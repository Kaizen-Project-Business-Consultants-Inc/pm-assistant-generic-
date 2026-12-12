import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import fsPromises from 'fs/promises';
import path from 'path';
import { authMiddleware } from '../../middleware/auth';
import { requireScope } from '../../middleware/requireScope';
import { requireProjectAccess } from '../../middleware/requireProjectAccess';
import { requireFeature, hasFeature } from '../../middleware/requireTier';
import { validateMimeType } from '../../utils/mimeValidator';
import { projectDocumentRepository } from '../../database/ProjectDocumentRepository';
import { documentEntityLinkRepository } from '../../database/DocumentEntityLinkRepository';
import { documentIntelligenceService } from '../../services/DocumentIntelligenceService';
import { isOldWordFile, OLD_WORD_MESSAGE } from '../../services/documentTextExtractor';
import { storageConnectorService } from '../../services/StorageConnectorService';
import { config } from '../../config';
import logger from '../../utils/logger';
import { heavyActionLimit } from '../../middleware/rateLimiter';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain',
  'text/csv',
  'text/markdown',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function documentIntelligenceRoutes(fastify: FastifyInstance) {
  fastify.addHook('preHandler', authMiddleware);
  // Every route that names a document must name it under its own project — otherwise access
  // checked against project A could edit, delete or reprocess project B's document (found by
  // the 2026-10-04 audit; same rule as routes/collaboration/risks.ts).
  fastify.addHook('preHandler', async (request, reply) => {
    const p = request.params as { projectId?: string; documentId?: string } | undefined;
    if (!p?.documentId || !p.projectId || reply.sent) return;
    const doc = await projectDocumentRepository.findById(p.documentId);
    if (!doc || doc.projectId !== p.projectId) return reply.status(404).send({ error: 'Document not found' });
  });

  // POST /:projectId/documents/upload — multipart file upload
  fastify.post('/:projectId/documents/upload', { preHandler: [requireScope('write'), requireProjectAccess('manager')] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const user = request.user!;
      const { projectId } = request.params as { projectId: string };

      // A JSON (or empty) body makes request.file() throw "the request is not multipart" — a 500 (2026-10-07)
      if (!request.isMultipart()) {
        return reply.status(400).send({ error: 'No file uploaded', message: 'Send the file as a form upload (multipart/form-data).' });
      }
      const file = await request.file();
      if (!file) return reply.status(400).send({ error: 'No file uploaded' });

      const buffer = await file.toBuffer();

      if (buffer.length > MAX_FILE_SIZE) {
        return reply.status(400).send({ error: 'File too large. Maximum size is 10MB.' });
      }

      const mimeCheck = validateMimeType(file.mimetype, buffer);
      if (!mimeCheck.valid || !ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        return reply.status(415).send({ error: 'Unsupported file type. Allowed: PDF, DOCX, DOC, TXT, CSV, MD.' });
      }

      // Save file to disk
      const docFilename = `${uuidv4()}${path.extname(file.filename)}`;
      const uploadDir = path.join(config.UPLOAD_DIR, 'documents', projectId);
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const filePath = path.join(uploadDir, docFilename);
      await fsPromises.writeFile(filePath, buffer);

      // Extract optional description from multipart fields
      const description = (file.fields?.description as any)?.value || null;

      // Create DB record
      const doc = await projectDocumentRepository.create({
        projectId,
        filename: docFilename,
        originalFilename: file.filename,
        contentType: file.mimetype,
        fileSize: buffer.length,
        uploadedBy: user.userId,
        description: description ? String(description).slice(0, 500) : undefined,
      });

      // Stored only. AI runs when someone asks for it — "Analyse with AI" (POST …/reprocess) — not
      // on every upload (audit 2, M1, 2026-10-11: the rule is AI only when a person asks).
      return { document: doc };
    } catch (error: any) {
      logger.error('Document upload error', { error: error.message });
      return reply.status(500).send({ error: 'Failed to upload document' });
    }
  });

  // GET /:projectId/documents — list documents with filters
  fastify.get('/:projectId/documents', { preHandler: [requireScope('read'), requireProjectAccess('viewer')] }, async (request: FastifyRequest) => {
    const { projectId } = request.params as { projectId: string };
    const query = request.query as {
      documentType?: string;
      projectPhase?: string;
      folder?: string;
      search?: string;
    };

    const [documents, aiOnPlan] = await Promise.all([
      projectDocumentRepository.findByProject(projectId, {
        documentType: query.documentType as any,
        projectPhase: query.projectPhase as any,
        folder: query.folder,
        search: query.search,
      }),
      hasFeature(request, 'ai_assistant'),
    ]);

    // canAnalyse: the plan has AI, so the screen shows "Analyse with AI" (it is hidden otherwise;
    // the button is also only for the project's Manager/Owner, decided on the client)
    return { documents, canAnalyse: aiOnPlan };
  });

  // GET /:projectId/documents/folders — list distinct folder names
  fastify.get('/:projectId/documents/folders', { preHandler: [requireScope('read'), requireProjectAccess('viewer')] }, async (request: FastifyRequest) => {
    const { projectId } = request.params as { projectId: string };
    const folders = await projectDocumentRepository.getDistinctFolders(projectId);
    return { folders };
  });

  // PATCH /:projectId/documents/:documentId — update description, folder, pin status
  fastify.patch('/:projectId/documents/:documentId', { preHandler: [requireScope('write'), requireProjectAccess('manager')] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { documentId } = request.params as { projectId: string; documentId: string };
    // A request with no body at all used to crash here (TypeError → 500) (2026-10-07)
    const body = (request.body ?? {}) as { description?: string | null; folder?: string | null; isPinned?: boolean };

    const document = await projectDocumentRepository.findById(documentId);
    if (!document) return reply.status(404).send({ error: 'Document not found' });

    await projectDocumentRepository.updateMeta(documentId, {
      description: body.description !== undefined ? (body.description ? String(body.description).slice(0, 500) : null) : undefined,
      folder: body.folder !== undefined ? (body.folder ? String(body.folder).slice(0, 100) : null) : undefined,
      isPinned: body.isPinned,
    });

    const updated = await projectDocumentRepository.findById(documentId);
    return { document: updated };
  });

  // GET /:projectId/documents/search — semantic search with text fallback
  fastify.get('/:projectId/documents/search', { preHandler: [requireScope('read'), requireProjectAccess('viewer')] }, async (request: FastifyRequest) => {
    const { projectId } = request.params as { projectId: string };
    const { q, topK } = request.query as { q?: string; topK?: string };

    if (!q || q.trim().length < 2) {
      return { results: [] };
    }

    const query = q.trim();
    // 1–50 documents (it was unbounded, and each document is now three pieces asked for)
    const asked = Number.parseInt(topK ?? '', 10);
    const limit = Number.isFinite(asked) ? Math.min(Math.max(asked, 1), 50) : 10;

    // Try semantic search first, fall back to text search
    try {
      const results = await documentIntelligenceService.searchDocuments(projectId, query, limit);
      if (results.length > 0) return { results };
    } catch (err: any) {
      logger.warn('Semantic search unavailable, falling back to text search', { error: err.message });
    }

    // Text-based fallback
    const docs = await projectDocumentRepository.findByProject(projectId, { search: query });
    return {
      results: docs.slice(0, limit).map(doc => ({ document: doc, score: 0 })),
    };
  });

  // GET /:projectId/documents/:documentId — full document with insights + linked entities
  fastify.get('/:projectId/documents/:documentId', { preHandler: [requireScope('read'), requireProjectAccess('viewer')] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, documentId } = request.params as { projectId: string; documentId: string };

    const document = await projectDocumentRepository.findById(documentId);
    // Another project's document must not be readable through this project's URL
    if (!document || (document as any).projectId !== projectId) return reply.status(404).send({ error: 'Document not found' });

    const entityLinks = await documentEntityLinkRepository.findByDocument(documentId);

    return { document, entityLinks };
  });

  // GET /:projectId/documents/:documentId/download — stream file back to client
  fastify.get('/:projectId/documents/:documentId/download', { preHandler: [requireScope('read'), requireProjectAccess('viewer'), heavyActionLimit('document-download', 60)] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, documentId } = request.params as { projectId: string; documentId: string };

    const document = await projectDocumentRepository.findById(documentId);
    if (!document || document.projectId !== projectId) {
      return reply.status(404).send({ error: 'Document not found' });
    }

    // BYOS: connector docs are streamed from the provider on-demand
    if (document.connectorId && document.externalId) {
      try {
        const buffer = await storageConnectorService.streamFileFromProvider(document.connectorId, document.externalId);
        return reply
          .header('Content-Type', document.contentType)
          .header('Content-Disposition', `attachment; filename="${encodeURIComponent(document.originalFilename)}"`)
          .header('Content-Length', buffer.length)
          .send(buffer);
      } catch (err: any) {
        logger.error('BYOS download failed', { documentId, connectorId: document.connectorId, error: err.message });
        return reply.status(502).send({ error: 'Failed to fetch file from storage provider' });
      }
    }

    // Locally uploaded documents — serve from disk
    const filePath = documentIntelligenceService.getFilePath(projectId, document.filename);
    try {
      await fsPromises.access(filePath);
    } catch {
      return reply.status(404).send({ error: 'File not found on disk' });
    }

    const stream = fs.createReadStream(filePath);
    return reply
      .header('Content-Type', document.contentType)
      .header('Content-Disposition', `attachment; filename="${encodeURIComponent(document.originalFilename)}"`)
      .header('Content-Length', document.fileSize)
      .send(stream);
  });

  // DELETE /:projectId/documents/:documentId — remove document + embeddings + entity links
  fastify.delete('/:projectId/documents/:documentId', { preHandler: [requireScope('write'), requireProjectAccess('manager')] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, documentId } = request.params as { projectId: string; documentId: string };

    const document = await projectDocumentRepository.findById(documentId);
    if (!document) return reply.status(404).send({ error: 'Document not found' });

    // Delete local file from disk (only for directly uploaded docs, not BYOS)
    if (document.filename && !document.connectorId) {
      try {
        const filePath = documentIntelligenceService.getFilePath(projectId, document.filename);
        await fsPromises.unlink(filePath);
      } catch {
        // File may already be gone
      }
    }

    // Delete embeddings (fire-and-forget)
    documentIntelligenceService.deleteDocumentEmbeddings(documentId).catch(() => {});

    // Delete from DB (entity links cascade via FK)
    await projectDocumentRepository.delete(documentId);

    return { success: true };
  });

  // POST /:projectId/documents/:documentId/reprocess — "Analyse with AI": the ONLY way a document
  // is analysed (upload and storage sync just store it — audit 2, M1). The project's Manager/Owner,
  // on a plan with AI; the AI budget is checked by claudeService as for every AI call.
  fastify.post('/:projectId/documents/:documentId/reprocess', { preHandler: [requireScope('write'), requireProjectAccess('manager'), requireFeature('ai_assistant')] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user!;
    const { projectId, documentId } = request.params as { projectId: string; documentId: string };

    const document = await projectDocumentRepository.findById(documentId);
    if (!document) return reply.status(404).send({ error: 'Document not found' });
    // An old Word file is kept and can be downloaded, but cannot be read: say so before anything starts
    if (isOldWordFile(document.contentType, document.originalFilename)) {
      return reply.status(400).send({ error: 'This file cannot be analysed', message: OLD_WORD_MESSAGE });
    }
    // A document from a connected storage (OneDrive, SharePoint…) isn't kept here: fetch it for the
    // analysis. An uploaded one is read from disk.
    const source = document.connectorId && document.externalId
      ? () => storageConnectorService.streamFileFromProvider(document.connectorId!, document.externalId!)
      : documentIntelligenceService.getFilePath(projectId, document.filename);

    // Claim it atomically: of two clicks only one starts (and pays for) the AI. A claim that has
    // said "processing" for over 10 minutes never finished and may be taken over.
    if (!(await projectDocumentRepository.claimForAnalysis(documentId))) {
      return reply.status(409).send({ error: 'Already analysing', message: 'This document is already being analysed — the results will show here when it finishes.' });
    }
    // Clear old entity links before analysing again
    await documentEntityLinkRepository.deleteByDocument(documentId);

    // Fire-and-forget: the list shows "Analysing…" until it finishes
    documentIntelligenceService.processDocument(projectId, documentId, source, user.userId).catch(err =>
      logger.error('Document analysis error', { documentId, error: err.message }),
    );

    return { success: true, message: 'Analysis started' };
  });
}
