import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/** Import screen wording the user approved 2026-12-11: AI suggests (the PM reviews), .mpp can't be uploaded, limit on its own line. */
vi.mock('../../services/api', () => ({ apiService: {} }));

import { ImportModal } from '../../components/schedule/ImportModal';

const show = () => render(
  <QueryClientProvider client={new QueryClient()}>
    <ImportModal isOpen onClose={() => {}} scheduleId="s1" projectId="p1" />
  </QueryClientProvider>,
);

describe('ImportModal wording', () => {
  afterEach(cleanup);

  it('says what can be uploaded, the limit, that AI only suggests, and how to bring a Microsoft Project plan', () => {
    show();
    const text = screen.getByRole('dialog', { name: 'Import Tasks' }).textContent ?? '';
    expect(text).toContain('Drag and drop a file here, or click to browse');
    expect(text).toContain('File types: .csv, .xlsx, .xml, .pdf, .docx, .txt');
    expect(text).toContain('Maximum size: 5 MB');
    expect(text).toContain('For PDF, Word and text files, AI suggests tasks for you to review before anything is added.');
    expect(text).toContain('A .mpp file can’t be uploaded. In Project choose File → Save As, pick “XML Format (*.xml)”, then import that .xml file here.');
    expect(text).not.toMatch(/analyz|extract tasks automatically/i);
  });

  it('says so on the first step when a file is over the limit (it used to stay silent)', () => {
    show();
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'plan.csv', { type: 'text/csv' });
    fireEvent.change(screen.getByLabelText('Choose a file to import'), { target: { files: [big] } });
    expect(screen.getByRole('alert').textContent).toBe('File too large (5.0MB). Maximum is 5 MB.');
  });

  it('does not offer old Word files (.doc), and says how to convert one that is dropped in anyway (2026-12-12)', () => {
    show();
    const picker = screen.getByLabelText('Choose a file to import') as HTMLInputElement;
    expect(picker.accept.split(',')).not.toContain('.doc');
    expect(picker.accept.split(',')).toContain('.docx');
    fireEvent.change(picker, { target: { files: [new File(['x'], 'Plan.DOC', { type: 'application/msword' })] } });
    expect(screen.getByRole('alert').textContent).toBe('Old Word files (.doc) can’t be read. Open it in Word, choose File → Save As, pick “Word Document (*.docx)”, then import that file.');
  });
});
