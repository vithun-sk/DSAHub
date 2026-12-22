import { Link } from 'react-router-dom';
import { Check, Bookmark, StickyNote, Flag } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext.jsx';
import { DifficultyBadge, PeriodBadges } from './Badges.jsx';

export function QuestionRow({
  question,
  index,
  sourceFrequency,
  companyBitmask,
  showTopics = true,
  onOpenNotes,
}) {
  const { getQuestionState, toggleSolved, toggleBookmark, toggleRevision } = useProgress();
  const qState = getQuestionState(question.id);
  const displayFreq = sourceFrequency ?? question.frequency;
  const hasNotes = Boolean(qState.notes && qState.notes.trim().length > 0);

  return (
    <tr className={`dh-row group ${qState.solved ? 'dh-row-solved' : ''}`}>
      {/* Solved checkbox (green filled square when completed, like screenshot) */}
      <td className="w-12 py-3.5 pl-4 pr-1 align-middle">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleSolved(question.id);
          }}
          role="checkbox"
          aria-checked={qState.solved}
          aria-label={`Mark ${question.title} as ${qState.solved ? 'unsolved' : 'solved'}`}
          className={`dh-tip-wrap flex h-[22px] w-[22px] items-center justify-center rounded-md transition-all duration-150 hover:scale-105 active:scale-95 ${
            qState.solved ? 'dh-checkbox-solved' : 'dh-checkbox'
          }`}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
          <span className="dh-tip">{qState.solved ? 'Completed' : 'Mark complete'}</span>
        </button>
      </td>

      {/* Question index */}
      {index !== undefined && (
        <td className="hidden w-11 py-3.5 pr-2 text-right font-mono text-xs text-ink-muted tabular-nums sm:table-cell">
          {index}.
        </td>
      )}

      {/* Title, topic tags & LC link */}
      <td className="min-w-[220px] py-3.5 pr-3 align-middle">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/questions/${question.canonicalSlug}`}
              className="dh-question-title text-[14px] font-medium leading-snug text-ink transition-colors duration-150 hover:text-accent-hover"
            >
              {question.title}
            </Link>
            <a
              href={question.leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Open ${question.title} on LeetCode`}
              className="dh-tip-wrap dh-lc-pill inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[10.5px] font-semibold leading-none"
            >
              LC
              <span className="dh-tip">Open on LeetCode</span>
            </a>
          </div>

          {showTopics && question.topics.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {question.topics.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="rounded-md border border-line bg-surface-sunken px-2 py-0.5 text-[11px] leading-none text-ink-secondary transition-colors group-hover:border-line-strong"
                >
                  {t}
                </span>
              ))}
              {question.topics.length > 3 && (
                <span className="px-0.5 font-mono text-[11px] leading-none text-accent">
                  +{question.topics.length - 3}
                </span>
              )}
            </div>
          )}

          {companyBitmask !== undefined && <PeriodBadges bitmask={companyBitmask} excludeAll />}
        </div>
      </td>

      {/* Difficulty */}
      <td className="w-24 py-3.5 pr-3 align-middle">
        <DifficultyBadge difficulty={question.difficulty} compact />
      </td>

      {/* Frequency */}
      <td className="hidden w-24 py-3.5 pr-3 align-middle md:table-cell">
        {displayFreq !== null && displayFreq !== undefined ? (
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs text-ink tabular-nums">{displayFreq.toFixed(1)}%</span>
            <div className="h-1 w-16 overflow-hidden rounded-full bg-surface-sunken">
              <div
                className="h-full rounded-full bg-accent transition-all duration-200"
                style={{ width: `${Math.min(100, Math.max(4, displayFreq))}%` }}
              />
            </div>
          </div>
        ) : (
          <span className="text-xs text-ink-muted">—</span>
        )}
      </td>

      {/* Acceptance */}
      <td className="hidden w-20 py-3.5 pr-3 font-mono text-xs text-ink-secondary tabular-nums align-middle lg:table-cell">
        {question.acceptanceRate !== null ? `${question.acceptanceRate.toFixed(1)}%` : '—'}
      </td>

      {/* Companies count */}
      <td className="hidden w-16 py-3.5 pr-3 text-right font-mono text-xs text-ink-secondary tabular-nums align-middle xl:table-cell">
        {question.companyCount}
      </td>

      {/* Actions with smooth hover effects & tooltips */}
      <td className="w-28 py-3.5 pr-4 align-middle">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenNotes?.(question);
            }}
            aria-label={`Edit notes for ${question.title}`}
            className={`dh-tip-wrap rounded-md p-1.5 transition-all duration-150 hover:scale-110 ${
              hasNotes
                ? 'bg-easy-soft text-easy'
                : 'text-ink-muted hover:bg-surface-sunken hover:text-ink'
            }`}
          >
            <StickyNote className="h-3.5 w-3.5" />
            <span className="dh-tip">{hasNotes ? 'Edit notes' : 'Add notes'}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleBookmark(question.id);
            }}
            aria-label={qState.bookmarked ? `Remove bookmark for ${question.title}` : `Bookmark ${question.title}`}
            className={`dh-tip-wrap rounded-md p-1.5 transition-all duration-150 hover:scale-110 ${
              qState.bookmarked
                ? 'bg-accent-soft text-accent'
                : 'text-ink-muted hover:bg-surface-sunken hover:text-ink'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={qState.bookmarked ? 'currentColor' : 'none'} />
            <span className="dh-tip">{qState.bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleRevision(question.id);
            }}
            aria-label={qState.revision ? `Unmark ${question.title} for revision` : `Mark ${question.title} for revision`}
            className={`dh-tip-wrap rounded-md p-1.5 transition-all duration-150 hover:scale-110 ${
              qState.revision
                ? 'bg-hard-soft text-hard'
                : 'text-ink-muted hover:bg-surface-sunken hover:text-ink'
            }`}
          >
            <Flag className="h-3.5 w-3.5" fill={qState.revision ? 'currentColor' : 'none'} />
            <span className="dh-tip">{qState.revision ? 'Marked for revision' : 'Flag for revision'}</span>
          </button>
        </div>
      </td>
    </tr>
  );
}
