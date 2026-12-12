import React, { useState, useRef, useCallback, useId } from 'react';
import { X, Upload, FileText, Sparkles, Trash2, Pencil } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import * as XLSX from 'xlsx';
import { apiService } from '../../services/api';
import { cleanCsvForImport, sheetToCsv } from '../../utils/csvCleaner';
import { parseMspdi } from '../../utils/mspdiParser';
import { ColumnMapper, TARGET_COLUMNS } from './ColumnMapper';
import { useModal } from '../../hooks/useModal';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';
import { ScheduleScoreChip, type ReviewBand } from './review/ScheduleScoreChip';
import { severityColor } from '../../utils/severityColors';
import { refreshAfterScheduleChange } from '../../utils/scheduleChanged';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheduleId: string;
  projectId: string;
  /** Opens the Schedule Review panel (the modal closes itself first). */
  onOpenReview?: () => void;
}

interface ParsedCSV {
  headers: string[];
  rows: string[][];
}

interface ImportReviewSummary {
  score: number;
  band: ReviewBand;
  counts: Record<string, number>;
  topFindings: Array<{ ruleId: string; rule: string; severity: string; message: string; taskIds: string[] }>;
}

interface ImportResult {
  succeeded: number;
  failed: { row: number; error: string }[];
  skipped?: { row: number; name: string; reason: string }[];
  warnings?: string[];
  resourcesCreated?: number;
  /** the people this import added, and the Responsibility words left blank because they are not names */
  peopleAdded?: string[];
  notPeople?: { word: string; count: number }[];
  dependenciesCreated?: number;
  baselineCreated?: boolean;
  durationNote?: string | null;
  review?: ImportReviewSummary | null;
}

interface ExtractedTask {
  name: string;
  wbs: string;
  startDate: string | null;
  endDate: string | null;
  duration: number | null;
  isSummary: boolean;
  predecessors: string | null;
  _included: boolean; // UI toggle
}

const DOCUMENT_EXTS = ['pdf', 'docx', 'txt'];

const hasPeopleNotes = (r: ImportResult): boolean => !!(r.peopleAdded?.length || r.notPeople?.length);

/** Who the import added as people, and the Responsibility words it left blank because they are not names */
function PeopleNotes({ result }: { result: ImportResult }) {
  const added = result.peopleAdded ?? [];
  const notPeople = result.notPeople ?? [];
  return (
    <>
      {added.length > 0 && <p><b>{added.length} {added.length === 1 ? 'person' : 'people'} added:</b> {added.join(', ')}. Undo removes them again.</p>}
      {notPeople.length > 0 && (<p><b>Left blank, not people:</b> {notPeople.map(n => `“${n.word}” in ${n.count} ${n.count === 1 ? 'task' : 'tasks'}`).join(', ')}. {notPeople.length === 1 ? 'It reads' : 'They read'} like a status, not a name.</p>)}
    </>
  );
}

/** Normalise any import response into the shape the result panel renders. */
function toImportResult(res: any): ImportResult {
  return {
    succeeded: res?.succeeded ?? 0,
    failed: res?.failed ?? [],
    skipped: res?.skipped ?? [],
    warnings: res?.warnings ?? [],
    resourcesCreated: res?.resourcesCreated ?? 0,
    peopleAdded: res?.peopleAdded ?? [],
    notPeople: res?.notPeople ?? [],
    dependenciesCreated: res?.dependenciesCreated ?? 0,
    baselineCreated: res?.baselineCreated ?? false,
    durationNote: res?.durationNote ?? null,
    review: res?.review ?? null,
  };
}

// ---------------------------------------------------------------------------
// CSV helpers
// ---------------------------------------------------------------------------

function parseCSV(text: string): ParsedCSV {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return { headers: [], rows: [] };

  const split = (line: string): string[] => {
    const result: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        result.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    result.push(cur.trim());
    return result;
  };

  const headers = split(lines[0]);
  const rows = lines.slice(1).map(split);
  return { headers, rows };
}


// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ImportModal({ isOpen, onClose, scheduleId, projectId, onOpenReview }: ImportModalProps) {
  const queryClient = useQueryClient();
  // Imported tasks (and their links) change the whole plan: every view of it fetches again (U38)
  const onImported = () => refreshAfterScheduleChange(queryClient, { scheduleId, projectId, people: true });
  const a11yId = useId();
  const [csvText, setCsvText] = useState('');
  const [parsed, setParsed] = useState<ParsedCSV | null>(null);
  const [columnMap, setColumnMap] = useState<Record<number, string>>({});
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState('');
  // The spreadsheet's name, for the Schedule History line ("Imported 42 tasks from plan.xlsx")
  const [fileName, setFileName] = useState('');
  const workbookRef = useRef<XLSX.WorkBook | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Document import state (AI extraction)
  const [extractedTasks, setExtractedTasks] = useState<ExtractedTask[] | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [docFileName, setDocFileName] = useState('');
  const [editingTaskIdx, setEditingTaskIdx] = useState<number | null>(null);

  const reset = () => {
    setCsvText('');
    setParsed(null);
    setColumnMap({});
    setResult(null);
    setError('');
    setSheetNames([]);
    setSelectedSheet('');
    setFileName('');
    workbookRef.current = null;
    setExtractedTasks(null);
    setExtracting(false);
    setDocFileName('');
    setEditingTaskIdx(null);
  };

  const handleClose = () => { reset(); onClose(); };

  const loadText = useCallback((text: string) => {
    setCsvText(text);
    setResult(null);
    setError('');
    const p = parseCSV(text);
    if (p.headers.length === 0) { setError('CSV appears empty.'); setParsed(null); return; }
    setParsed(p);
    setColumnMap({}); // ColumnMapper will auto-map via its useEffect
  }, []);

  const isExcelFile = (file: File) => {
    const ext = file.name.toLowerCase().split('.').pop();
    return ext === 'xlsx' || ext === 'xls' || ext === 'xlsb' ||
      file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      file.type === 'application/vnd.ms-excel';
  };

  const handleDocumentFile = async (file: File) => {
    setExtracting(true);
    setError('');
    setDocFileName(file.name);
    try {
      const res = await apiService.importDocument(scheduleId, file);
      if (!res.tasks || res.tasks.length === 0) {
        setError('No tasks could be extracted from this document.');
        setExtracting(false);
        return;
      }
      setExtractedTasks(res.tasks.map(t => ({ ...t, _included: true })));
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Failed to extract tasks from document'));
      setDocFileName('');
    } finally {
      setExtracting(false);
    }
  };

  const handleImportExtracted = async () => {
    if (!extractedTasks) return;
    const included = extractedTasks.filter(t => t._included);
    if (included.length === 0) { setError('No tasks selected for import.'); return; }
    setImporting(true);
    setError('');
    try {
      // Convert to import-structured format using WBS for hierarchy
      const tasks = included.map((t, idx) => ({
        name: t.name,
        uid: idx + 1,
        wbs: t.wbs,
        startDate: t.startDate || undefined,
        endDate: t.endDate || undefined,
        duration: t.duration || undefined,
        predecessors: t.predecessors || undefined,
        isMilestone: !t.isSummary && t.duration === 0,
        outlineLevel: (t.wbs.split('.').length - 1) + 1, // "1" → 1, "1.1" → 2, "1.1.1" → 3
      }));
      const res = await apiService.importStructured(scheduleId, tasks, docFileName || undefined);
      setResult(toImportResult(res));
      if ((res.succeeded ?? 0) > 0) onImported();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Import failed'));
    } finally {
      setImporting(false);
    }
  };

  const handleFile = (file: File) => {
    setError('');
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    if (file.size > MAX_FILE_SIZE) {
      setError(`File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum is 5 MB.`);
      return;
    }

    const ext = file.name.toLowerCase().split('.').pop();
    setFileName(file.name);

    // An old Word file (.doc) cannot be read (only .docx can): say how to convert it, instead of failing later (2026-12-12)
    if (ext === 'doc') {
      setError('Old Word files (.doc) can’t be read. Open it in Word, choose File → Save As, pick “Word Document (*.docx)”, then import that file.');
      return;
    }

    // Route document files to AI extraction
    if (ext && DOCUMENT_EXTS.includes(ext)) {
      handleDocumentFile(file);
      return;
    }

    // Handle MS Project XML (.xml)
    if (ext === 'xml') {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const xmlText = (e.target?.result as string) ?? '';
          const mspdiTasks = parseMspdi(xmlText);
          if (mspdiTasks.length === 0) { setError('No tasks found in XML file.'); return; }
          setImporting(true);
          const res = await apiService.importStructured(scheduleId, mspdiTasks, file.name);
          setResult(toImportResult(res));
          if ((res.succeeded ?? 0) > 0) onImported();
        } catch (err: unknown) {
          setError(getApiErrorMessage(err, 'Failed to parse XML file'));
        } finally {
          setImporting(false);
        }
      };
      reader.readAsText(file);
      return;
    }

    if (isExcelFile(file)) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          if (workbook.SheetNames.length === 0) { setError('Excel file has no sheets.'); return; }

          if (workbook.SheetNames.length > 1) {
            workbookRef.current = workbook;
            setSheetNames(workbook.SheetNames);
            setSelectedSheet(workbook.SheetNames[0]);
            // Auto-load first sheet so column mapping appears immediately
            const csv = sheetToCsv(XLSX, workbook.Sheets[workbook.SheetNames[0]]);
            loadText(cleanCsvForImport(csv));
          } else {
            const csv = sheetToCsv(XLSX, workbook.Sheets[workbook.SheetNames[0]]);
            loadText(cleanCsvForImport(csv));
          }
        } catch (err: unknown) {
          setError(getApiErrorMessage(err, 'Failed to parse Excel file'));
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      const reader = new FileReader();
      reader.onload = (e) => loadText(cleanCsvForImport((e.target?.result as string) ?? ''));
      reader.readAsText(file);
    }
  };

  const handleSheetSelect = (name: string) => {
    setSelectedSheet(name);
    if (workbookRef.current) {
      const csv = sheetToCsv(XLSX, workbookRef.current.Sheets[name]);
      loadText(cleanCsvForImport(csv));
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleImport = async () => {
    if (!parsed) return;
    setImporting(true);
    setError('');
    try {
      // Convert index-based columnMap to header-name-based for the server
      // Every header gets an entry: mapped field or '_skip' for unmapped/skipped columns
      const headerMap: Record<string, string> = {};
      for (let i = 0; i < parsed.headers.length; i++) {
        const header = parsed.headers[i];
        if (header) {
          headerMap[header] = columnMap[i] || '_skip';
        }
      }
      const res = await apiService.importTasks(scheduleId, csvText, headerMap, fileName || undefined);
      const data = res?.data ?? res;
      setResult(toImportResult(data));
      if ((data.succeeded ?? 0) > 0) onImported();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Import failed'));
    } finally {
      setImporting(false);
    }
  };

  const { dialogRef, handleKeyDown } = useModal(isOpen, onClose);

  if (!isOpen) return null;

  const previewRows = parsed?.rows.slice(0, 10) ?? [];
  const mappedCount = Object.values(columnMap).filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Import Tasks" onKeyDown={handleKeyDown} tabIndex={-1} className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-3xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Import Tasks</h2>
          <button onClick={handleClose} aria-label="Close" className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Result summary */}
          {result && (
            <div className="space-y-2">
              <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-sm font-medium">
                {result.succeeded} task{result.succeeded !== 1 ? 's' : ''} imported successfully.
                {result.resourcesCreated ? ` ${result.resourcesCreated} resource${result.resourcesCreated !== 1 ? 's' : ''} added.` : ''}
              </div>
              {(result.dependenciesCreated || result.baselineCreated || result.durationNote || hasPeopleNotes(result) || (result.skipped && result.skipped.length > 0)) && (
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-sm space-y-1">
                  <PeopleNotes result={result} />
                  {result.dependenciesCreated ? (
                    <p>{result.dependenciesCreated} {result.dependenciesCreated === 1 ? 'dependency' : 'dependencies'} linked from predecessors.</p>
                  ) : null}
                  {result.baselineCreated ? <p>Captured an &ldquo;Imported baseline&rdquo; from the file.</p> : null}
                  {result.durationNote ? <p>{result.durationNote}</p> : null}
                  {result.skipped && result.skipped.length > 0 ? (
                    <p>
                      {result.skipped.length} row{result.skipped.length !== 1 ? 's' : ''} skipped as legend/artefacts
                      {`: ${result.skipped.slice(0, 5).map(s => s.name).join(', ')}`}
                      {result.skipped.length > 5 ? '…' : '.'}
                    </p>
                  ) : null}
                </div>
              )}
              {result.warnings && result.warnings.length > 0 && (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 text-sm space-y-1">
                  <p className="font-medium">{result.warnings.length} predecessor warning{result.warnings.length !== 1 ? 's' : ''}:</p>
                  <ul className="list-disc list-inside">
                    {result.warnings.slice(0, 8).map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                    {result.warnings.length > 8 && <li>…and {result.warnings.length - 8} more.</li>}
                  </ul>
                </div>
              )}
              {result.failed.length > 0 && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-300 text-sm space-y-1">
                  <p className="font-medium">{result.failed.length} row{result.failed.length !== 1 ? 's' : ''} failed:</p>
                  <ul className="list-disc list-inside">
                    {result.failed.map((f, i) => (
                      <li key={i}>Row {f.row}: {f.error}</li>
                    ))}
                  </ul>
                </div>
              )}
              {result.review && (
                <div className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 space-y-2" data-testid="import-review-summary">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Schedule Review</span>
                      <ScheduleScoreChip score={result.review.score} band={result.review.band} />
                    </div>
                    {onOpenReview && (
                      <button
                        type="button"
                        onClick={() => { reset(); onOpenReview(); }}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-primary-600 text-white hover:bg-primary-700"
                      >
                        Review and fix
                      </button>
                    )}
                  </div>
                  {result.review.topFindings.length > 0 && (
                    <ul className="space-y-1">
                      {result.review.topFindings.map((f, i) => (
                        <li key={`${f.ruleId}-${i}`} className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
                          <span className={`shrink-0 mt-px px-1.5 py-0 rounded-full font-semibold ${severityColor(f.severity)}`}>{f.severity}</span>
                          <span className="min-w-0"><span className="font-medium">{f.rule}.</span> {f.message}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <button onClick={reset} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Import more</button>
            </div>
          )}

          {/* Input area (hidden after results) */}
          {!result && (
            <>
              {/* AI extracting spinner */}
              {extracting && (
                <div className="flex flex-col items-center justify-center gap-3 p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-purple-500 border-t-transparent" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">Analysing <span className="font-medium">{docFileName}</span>...</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">AI is reading your document and suggesting tasks</p>
                </div>
              )}

              {/* AI-extracted tasks preview */}
              {extractedTasks && !extracting && (
                <>
                  <div className="flex items-center gap-2 text-sm text-purple-600 dark:text-purple-400">
                    <Sparkles size={16} />
                    <span className="font-medium">AI extracted {extractedTasks.length} tasks from {docFileName}</span>
                  </div>

                  <div className="overflow-x-auto border dark:border-gray-700 rounded-lg max-h-[45vh] overflow-y-auto">
                    <table className="min-w-full text-xs">
                      <thead className="sticky top-0">
                        <tr className="bg-gray-50 dark:bg-gray-700">
                          <th className="px-2 py-2 text-center w-8">
                            <input
                              aria-label="Include all tasks"
                              type="checkbox"
                              checked={extractedTasks.every(t => t._included)}
                              onChange={(e) => setExtractedTasks(prev => prev!.map(t => ({ ...t, _included: e.target.checked })))}
                              className="w-3.5 h-3.5 rounded border-gray-300 dark:border-gray-600 text-primary-600"
                            />
                          </th>
                          <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-gray-300 w-12">WBS</th>
                          <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-gray-300">Task</th>
                          <th className="px-2 py-2 text-center font-medium text-gray-600 dark:text-gray-300 w-16">Days</th>
                          <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-gray-300 w-24">Start</th>
                          <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-gray-300 w-24">End</th>
                          <th className="px-2 py-2 text-center font-medium text-gray-600 dark:text-gray-300 w-16" />
                        </tr>
                      </thead>
                      <tbody>
                        {extractedTasks.map((task, idx) => {
                          const indent = (task.wbs.split('.').length - 1) * 16;
                          const isEditing = editingTaskIdx === idx;
                          return (
                            <tr
                              key={idx}
                              className={`border-t dark:border-gray-700 ${!task._included ? 'opacity-40' : ''} ${task.isSummary ? 'bg-gray-50 dark:bg-gray-700/50 font-medium' : 'even:bg-gray-50/50 dark:even:bg-gray-700/30'}`}
                            >
                              <td className="px-2 py-1.5 text-center">
                                <input
                                  aria-label={`Include ${task.name}`}
                                  type="checkbox"
                                  checked={task._included}
                                  onChange={() => setExtractedTasks(prev => prev!.map((t, i) => i === idx ? { ...t, _included: !t._included } : t))}
                                  className="w-3.5 h-3.5 rounded border-gray-300 dark:border-gray-600 text-primary-600"
                                />
                              </td>
                              <td className="px-2 py-1.5 text-gray-500 dark:text-gray-400 font-mono">{task.wbs}</td>
                              <td className="px-2 py-1.5 text-gray-800 dark:text-gray-200">
                                {isEditing ? (
                                  <input
                                    aria-label={`Name for ${task.name}`}
                                    type="text"
                                    value={task.name}
                                    onChange={(e) => setExtractedTasks(prev => prev!.map((t, i) => i === idx ? { ...t, name: e.target.value } : t))}
                                    onBlur={() => setEditingTaskIdx(null)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') setEditingTaskIdx(null); }}
                                    autoFocus
                                    className="w-full text-xs bg-white dark:bg-gray-900 border dark:border-gray-600 rounded px-1 py-0.5"
                                  />
                                ) : (
                                  <span style={{ paddingLeft: indent }} className={task.isSummary ? 'font-semibold' : ''}>
                                    {task.name}
                                  </span>
                                )}
                              </td>
                              <td className="px-2 py-1.5 text-center text-gray-600 dark:text-gray-400">
                                {isEditing ? (
                                  <input
                                    aria-label={`Duration for ${task.name}`}
                                    type="number"
                                    value={task.duration ?? ''}
                                    onChange={(e) => setExtractedTasks(prev => prev!.map((t, i) => i === idx ? { ...t, duration: e.target.value ? Number(e.target.value) : null } : t))}
                                    className="w-12 text-xs text-center bg-white dark:bg-gray-900 border dark:border-gray-600 rounded px-1 py-0.5"
                                  />
                                ) : (
                                  task.duration ?? '—'
                                )}
                              </td>
                              <td className="px-2 py-1.5 text-gray-600 dark:text-gray-400">{task.startDate ?? '—'}</td>
                              <td className="px-2 py-1.5 text-gray-600 dark:text-gray-400">{task.endDate ?? '—'}</td>
                              <td className="px-2 py-1.5 text-center">
                                <div className="flex items-center gap-1 justify-center">
                                  <button
                                    onClick={() => setEditingTaskIdx(isEditing ? null : idx)}
                                    className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                                    title="Edit task"
                                  >
                                    <Pencil size={12} />
                                  </button>
                                  <button
                                    // eslint-disable-next-line no-restricted-syntax -- not per row: runs once, when this row's Remove is clicked
                                    onClick={() => setExtractedTasks(prev => prev!.filter((_, i) => i !== idx))}
                                    className="p-0.5 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-500 hover:text-red-500"
                                    title="Remove task"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

                  <div className="flex items-center justify-between">
                    <button onClick={reset} className="text-sm text-gray-500 dark:text-gray-400 hover:underline">Back</button>
                    <button
                      disabled={importing || extractedTasks.filter(t => t._included).length === 0}
                      onClick={handleImportExtracted}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {importing ? 'Importing…' : (
                        <>
                          <Sparkles size={16} />
                          Import {extractedTasks.filter(t => t._included).length} tasks
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}

              {/* File drop zone */}
              {!parsed && !extractedTasks && !extracting && (
                <>
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={onDrop}
                    onClick={() => fileRef.current?.click()}
                    className={`flex flex-col items-center justify-center gap-2 p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                      dragOver
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'
                    }`}
                  >
                    <Upload size={32} className="text-gray-500 dark:text-gray-400" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">Drag and drop a file here, or click to browse</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">File types: .csv, .xlsx, .xml, .pdf, .docx, .txt</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Maximum size: 5 MB</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">For PDF, Word and text files, AI suggests tasks for you to review before anything is added.</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Using Microsoft Project? A .mpp file can&rsquo;t be uploaded. In Project choose File → Save As, pick &ldquo;XML Format (*.xml)&rdquo;, then import that .xml file here.</p>
                    <input aria-label="Choose a file to import" ref={fileRef} type="file" accept=".csv,.xlsx,.xls,.xml,.pdf,.docx,.txt,text/csv,text/xml,application/xml,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/plain" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; /* so the same file can be chosen again */ }} />
                  </div>

                  <div id={`${a11yId}-or-paste-csv-label`} className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <span className="flex-1 border-t dark:border-gray-700" />or paste CSV below<span className="flex-1 border-t dark:border-gray-700" />
                  </div>

                  <textarea
                    aria-labelledby={`${a11yId}-or-paste-csv-label`}
                    rows={5}
                    placeholder="name,status,priority,startDate,endDate&#10;Task A,not_started,high,2026-07-01,2026-07-15"
                    className="w-full rounded-lg border dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-gray-100 p-3 font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y"
                    value={csvText}
                    onChange={(e) => { setCsvText(e.target.value); setFileName(''); }}
                  />
                  <button
                    disabled={!csvText.trim()}
                    onClick={() => loadText(csvText)}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <FileText size={16} /> Parse CSV
                  </button>
                  {/* A refused file (too large, unreadable, nothing found in it) must say so here: this step used to stay silent. */}
                  {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                </>
              )}

              {/* Sheet selector for multi-sheet Excel files */}
              {sheetNames.length > 1 && (
                <div>
                  <h3 id={`${a11yId}-select-sheet-label`} className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Sheet</h3>
                  <select
                    aria-labelledby={`${a11yId}-select-sheet-label`}
                    value={selectedSheet}
                    onChange={(e) => handleSheetSelect(e.target.value)}
                    className="text-sm rounded border dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 px-3 py-2 w-full"
                  >
                    {sheetNames.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Column mapping & preview */}
              {parsed && (
                <>
                  <ColumnMapper
                    headers={parsed.headers}
                    mappings={columnMap}
                    onMappingsChange={setColumnMap}
                    sampleRows={parsed.rows}
                  />

                  {/* Preview table */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Preview (first {Math.min(previewRows.length, 10)} of {parsed.rows.length} rows)
                    </h3>
                    <div className="overflow-x-auto border dark:border-gray-700 rounded-lg">
                      <table className="min-w-full text-xs">
                        <thead>
                          <tr className="bg-gray-50 dark:bg-gray-700">
                            {parsed.headers.map((h, i) => (
                              <th key={i} className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300 whitespace-nowrap">
                                {h}
                                {/* eslint-disable-next-line no-restricted-syntax -- small: the file's column headers × our 17 import fields */}
                                {columnMap[i] && <span className="ml-1 text-blue-500 dark:text-blue-400">({TARGET_COLUMNS.find((c) => c.value === columnMap[i])?.label})</span>}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {previewRows.map((row, ri) => (
                            <tr key={ri} className="border-t dark:border-gray-700 even:bg-gray-50 dark:even:bg-gray-700">
                              {parsed.headers.map((_, ci) => (
                                <td key={ci} className="px-3 py-1.5 text-gray-800 dark:text-gray-200 whitespace-nowrap max-w-[200px] truncate">
                                  {row[ci] ?? ''}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <button onClick={reset} className="text-sm text-gray-500 dark:text-gray-400 hover:underline">Back</button>
                    <button
                      disabled={importing || mappedCount === 0}
                      onClick={handleImport}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {importing ? 'Importing…' : `Import ${parsed.rows.length} rows`}
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
