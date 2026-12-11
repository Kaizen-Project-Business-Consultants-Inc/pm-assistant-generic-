import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PastProjectLessonsBox } from '../../components/lessons/PastProjectLessonsBox';

/** The one lessons box on a project's Overview (2026-12-11): the company's own lessons, or nothing. */
const getRelevantLessons = vi.fn();
vi.mock('../../services/api', () => ({ apiService: { getRelevantLessons: (...a: unknown[]) => getRelevantLessons(...a) } }));

const show = (props: { projectType?: string | null } = { projectType: 'it' }) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <PastProjectLessonsBox {...props} />
    </QueryClientProvider>,
  );

const lesson = (n: number, extra: Record<string, unknown> = {}) => ({ id: `l${n}`, title: `Lesson ${n}`, impact: 'negative', recommendation: `Do ${n}`, projectName: 'Alpha rollout', ...extra });

beforeEach(() => getRelevantLessons.mockReset());
afterEach(cleanup);

describe('PastProjectLessonsBox', () => {
  it('shows nothing at all when the company has no lessons', async () => {
    getRelevantLessons.mockResolvedValue({ lessons: [] });
    const { container } = show();
    // by project type only: a project's free-text Category is not a lesson category
    await waitFor(() => expect(getRelevantLessons).toHaveBeenCalledWith('it'));
    expect(container).toBeEmptyDOMElement();
  });

  it('lists each lesson with its advice, its impact in words and the project it came from', async () => {
    getRelevantLessons.mockResolvedValue({ lessons: [lesson(1), lesson(2, { impact: 'positive', projectName: 'Beta move' }), lesson(3, { impact: undefined, recommendation: '', projectName: '' })] });
    show();
    expect(await screen.findByRole('region', { name: 'Lessons from your past projects' })).toBeInTheDocument();
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Lesson 1');
    expect(rows[0]).toHaveTextContent('Do 1');
    expect(rows[0]).toHaveTextContent('Negative');
    expect(rows[0]).toHaveTextContent('From: Alpha rollout');
    expect(rows[1]).toHaveTextContent('Positive');
    expect(rows[1]).toHaveTextContent('From: Beta move');
    expect(rows[2]).toHaveTextContent('Neutral');
    expect(rows[2]).not.toHaveTextContent('From:');
  });

  it('shows five at most', async () => {
    getRelevantLessons.mockResolvedValue({ lessons: [1, 2, 3, 4, 5, 6, 7].map(n => lesson(n)) });
    show();
    await screen.findByText('Lesson 1');
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
  });

  it('Dismiss takes the box away', async () => {
    getRelevantLessons.mockResolvedValue({ lessons: [lesson(1)] });
    const { container } = show();
    fireEvent.click(await screen.findByRole('button', { name: 'Dismiss lessons' }));
    expect(container).toBeEmptyDOMElement();
  });
});
