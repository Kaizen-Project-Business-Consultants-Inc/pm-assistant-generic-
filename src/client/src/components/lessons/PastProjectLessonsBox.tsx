import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, X } from 'lucide-react';
import { apiService } from '../../services/api';

interface Lesson {
  id: string;
  title: string;
  impact?: string;
  recommendation?: string;
  projectName?: string;
}

const IMPACT: Record<string, { label: string; className: string }> = {
  positive: { label: 'Positive', className: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' },
  negative: { label: 'Negative', className: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300' },
  neutral: { label: 'Neutral', className: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300' },
};

/**
 * The one lessons box on a project's Overview: up to five lessons from the company's own past
 * projects of the same type (the server never offers the sample project's). Nothing at all when
 * there are none. A project's Category is free text and a lesson's is a fixed list, so the two are
 * not matched: doing so hid every lesson from a project that had a Category.
 */
export function PastProjectLessonsBox({ projectType }: { projectType?: string | null }) {
  const [dismissed, setDismissed] = useState(false);
  const { data } = useQuery({
    queryKey: ['past-project-lessons', projectType],
    queryFn: () => apiService.getRelevantLessons(projectType || undefined),
    enabled: !dismissed,
    staleTime: 300_000,
  });
  const lessons: Lesson[] = (data?.lessons || []).slice(0, 5);
  if (dismissed || lessons.length === 0) return null;

  return (
    <section aria-labelledby="past-project-lessons-title" className="rounded-xl border border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/10 p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-primary-600 dark:text-primary-400" aria-hidden="true" />
          <h3 id="past-project-lessons-title" className="text-sm font-semibold text-primary-800 dark:text-primary-300">Lessons from your past projects</h3>
        </div>
        <button type="button" onClick={() => setDismissed(true)} className="p-1 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800/50" aria-label="Dismiss lessons">
          <X className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" aria-hidden="true" />
        </button>
      </div>
      <ul className="space-y-1.5">
        {lessons.map((lesson) => {
          const impact = IMPACT[lesson.impact || 'neutral'] || IMPACT.neutral;
          return (
            <li key={lesson.id} className="flex items-start gap-2 px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-primary-100 dark:border-primary-900/30">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-gray-800 dark:text-gray-200">{lesson.title}</p>
                {lesson.recommendation && <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{lesson.recommendation}</p>}
                {lesson.projectName && <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">From: {lesson.projectName}</p>}
              </div>
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium shrink-0 ${impact.className}`}>{impact.label}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
