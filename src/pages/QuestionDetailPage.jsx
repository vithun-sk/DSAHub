import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Bookmark,
  Flag,
  ExternalLink,
  Save,
  Star,
  Hash,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import { PROBLEM_WALKTHROUGHS } from '../data/problemWalkthroughs.js';
import { DifficultyBadge, PeriodBadges, LoadingState, ErrorState } from '../components/ui/Badges.jsx';

function renderInlineCode(text) {
  const parts = String(text).split(/(`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="mx-0.5 rounded-md border border-line bg-surface-sunken px-1.5 py-0.5 font-mono text-[13px] text-ink"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function QuestionDetailPage() {
  const { slug } = useParams();
  const { data, loading, error, retryLoad, questionCompanies, ensureQuestionCompanies } = useData();
  const {
    getQuestionState,
    toggleSolved,
    toggleBookmark,
    toggleRevision,
    saveQuestionNotes,
    markQuestionViewed,
  } = useProgress();

  const [notesDraft, setNotesDraft] = useState('');
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [activeExampleIdx, setActiveExampleIdx] = useState(0);

  const question = data?.questionById.get(slug);
  const qState = getQuestionState(slug);
  const walkthrough = PROBLEM_WALKTHROUGHS[slug] || null;
  const savedNote = (qState.notes || '').trim();

  useEffect(() => {
    setActiveExampleIdx(0);
    setNotesDraft('');
    setIsEditingExisting(false);
    setSavedNotice('');
  }, [slug]);

  useEffect(() => {
    if (data && !questionCompanies) {
      ensureQuestionCompanies().catch(() => {});
    }
  }, [data, questionCompanies, ensureQuestionCompanies]);

  useEffect(() => {
    if (question) {
      markQuestionViewed(question.id);
    }
  }, [question?.id, markQuestionViewed]);

  const askingCompanies = useMemo(() => {
    if (!data || !question || !questionCompanies) return [];
    const rawList = questionCompanies[question.idx] || [];
    return rawList
      .map(([cIdx, bitmask, maxFreq]) => ({
        company: data.companyByIdx.get(cIdx),
        bitmask,
        maxFreq,
      }))
      .filter((item) => item.company && item.company.totalUnique > 0);
  }, [data, question, questionCompanies]);

  const topStarCount = Math.min(5, askingCompanies.length);

  if (loading) return <LoadingState label="Loading question details..." />;
  if (error) return <div className="mx-auto max-w-6xl p-6"><ErrorState message={error} onRetry={retryLoad} /></div>;

  if (!question) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-xl font-semibold text-ink">Question Not Found</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          No question exists for slug <code className="font-mono text-accent">{slug}</code>.
        </p>
        <Link
          to="/sheet"
          className="dh-btn-secondary mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to DSA Sheet
        </Link>
      </div>
    );
  }

  function handleSaveNotes() {
    const clean = notesDraft.trim();
    if (!clean) return;
    const nextValue =
      isEditingExisting || !savedNote
        ? clean
        : `${savedNote}\n\n${clean}`;
    saveQuestionNotes(question.id, nextValue);
    setNotesDraft('');
    setIsEditingExisting(false);
    setSavedNotice('Saved');
    setTimeout(() => setSavedNotice(''), 1800);
  }

  function handleEditExisting() {
    setNotesDraft(qState.notes || '');
    setIsEditingExisting(true);
  }

  function handleDeleteNote() {
    saveQuestionNotes(question.id, '');
    setNotesDraft('');
    setIsEditingExisting(false);
    setSavedNotice('Deleted');
    setTimeout(() => setSavedNotice(''), 1500);
  }

  const primaryCat = question.categoryIds.length > 0 ? data.categoryById.get(question.categoryIds[0]) : null;
  const eyebrowLabel = primaryCat ? primaryCat.name.toUpperCase() : 'DSA PROBLEM';
  const examples = walkthrough?.examples || [];
  const currentExample = examples[activeExampleIdx] || examples[0] || null;
  const highlightSet = new Set(currentExample?.highlight || []);

  return (
    <div className="dh-fade-in mx-auto max-w-[1280px] space-y-6 px-4 py-7 sm:px-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-ink-secondary">
        <Link to="/sheet" className="inline-flex items-center gap-1 transition-colors hover:text-accent">
          <ArrowLeft className="h-3.5 w-3.5" />
          DSA Sheet
        </Link>
        <span className="text-ink-muted">/</span>
        <span className="truncate font-mono text-ink-muted">{question.canonicalSlug}</span>
      </div>

      {/* Top 2-column layout: Problem & Test Cases left | Asked at right */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        {/* Left Main Column */}
        <div className="min-w-0 space-y-7">
          {/* Header block */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              {eyebrowLabel}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-[-0.03em] text-ink sm:text-[34px]">
                {question.title}
              </h1>
              <DifficultyBadge difficulty={question.difficulty} />
            </div>

            <p className="mt-3 text-sm text-ink-secondary">
              Key concept:{' '}
              <span className="font-medium text-ink">
                {walkthrough?.keyConcept ||
                  (question.topics.length > 0 ? question.topics.join(', ') : 'Core DSA Problem')}
              </span>
            </p>

            {/* Quick action bar */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href={question.leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="dh-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
              >
                Solve on LeetCode
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => toggleSolved(question.id)}
                aria-pressed={qState.solved}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                  qState.solved
                    ? 'dh-badge-easy'
                    : 'dh-btn-secondary'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                {qState.solved ? 'Completed' : 'Mark Completed'}
              </button>

              <button
                type="button"
                onClick={() => toggleBookmark(question.id)}
                aria-pressed={qState.bookmarked}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                  qState.bookmarked
                    ? 'dh-badge-accent'
                    : 'dh-btn-secondary text-ink-secondary'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" fill={qState.bookmarked ? 'currentColor' : 'none'} />
                {qState.bookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>

              <button
                type="button"
                onClick={() => toggleRevision(question.id)}
                aria-pressed={qState.revision}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                  qState.revision
                    ? 'dh-badge-hard'
                    : 'dh-btn-secondary text-ink-secondary'
                }`}
              >
                <Flag className="h-3.5 w-3.5" fill={qState.revision ? 'currentColor' : 'none'} />
                {qState.revision ? 'Revision' : 'Flag'}
              </button>
            </div>
          </div>

          {/* Problem Section */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-ink">Problem</h2>
            {walkthrough ? (
              <div className="space-y-3 text-[15px] leading-relaxed text-ink-secondary">
                {walkthrough.paragraphs.map((p, idx) => (
                  <p key={idx}>{renderInlineCode(p)}</p>
                ))}
              </div>
            ) : (
              <div className="dh-card space-y-3 p-5 text-sm leading-relaxed text-ink-secondary">
                <p>
                  This problem (<code className="rounded bg-surface-sunken px-1.5 py-0.5 font-mono text-xs text-ink">{question.canonicalSlug}</code>) is indexed from the company-wise LeetCode repository with verified frequency, acceptance rate, topics, and company associations.
                </p>
                <p>
                  Full problem text and judge test cases are hosted directly on LeetCode — click <strong className="font-medium text-ink">Solve on LeetCode</strong> above to read the complete prompt and run submissions.
                </p>
              </div>
            )}
          </section>

          {/* Interactive Test Cases Section */}
          {currentExample && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-ink">Test cases</h2>

              <div className="flex flex-wrap items-center gap-2">
                {examples.map((ex, idx) => {
                  const active = idx === activeExampleIdx;
                  return (
                    <button
                      key={ex.label}
                      type="button"
                      onClick={() => setActiveExampleIdx(idx)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-150 ${
                        active ? 'dh-nav-active' : 'dh-btn-secondary text-ink-secondary'
                      }`}
                    >
                      {ex.label}
                    </button>
                  );
                })}
              </div>

              <div className="dh-card grid gap-6 p-5 sm:p-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                      Input
                    </p>
                    <pre className="dh-card-sunken mt-2 overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-ink">
                      {currentExample.input}
                    </pre>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                      Output
                    </p>
                    <p className="mt-1.5 font-mono text-lg font-semibold text-easy tabular-nums">
                      {currentExample.output}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-center space-y-4 border-t border-line pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                  {Array.isArray(currentExample.cells) && currentExample.cells.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {currentExample.cells.map((val, cIdx) => {
                        const hit = highlightSet.has(cIdx);
                        return (
                          <div key={cIdx} className="flex flex-col items-center gap-1">
                            <div
                              className={`flex h-11 min-w-[44px] items-center justify-center rounded-xl border px-2.5 font-mono text-sm font-semibold tabular-nums transition-transform duration-150 hover:scale-105 ${
                                hit
                                  ? 'dh-badge-easy shadow-sm'
                                  : 'dh-card-sunken text-ink'
                              }`}
                            >
                              {val}
                            </div>
                            <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                              {cIdx}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {currentExample.formula && (
                    <p className="font-mono text-lg font-semibold text-ink">
                      {currentExample.formula}
                    </p>
                  )}

                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {currentExample.explanation}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Metadata & Topics */}
          <section className="dh-card space-y-4 p-5">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-muted">Max Frequency</p>
                <p className="mt-1 font-mono text-base font-semibold text-ink tabular-nums">
                  {question.frequency !== null ? `${question.frequency.toFixed(1)}%` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-muted">Acceptance Rate</p>
                <p className="mt-1 font-mono text-base font-semibold text-ink tabular-nums">
                  {question.acceptanceRate !== null ? `${question.acceptanceRate.toFixed(1)}%` : 'N/A'}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[11px] uppercase tracking-wider text-ink-muted">Time Periods</p>
                <div className="mt-1.5">
                  <PeriodBadges bitmask={question.periodsBitmask} />
                </div>
              </div>
            </div>

            {question.topicIndices.length > 0 && (
              <div className="border-t border-line pt-4">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <Hash className="h-3.5 w-3.5" />
                  Topic Tags
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {question.topicIndices.map((ti) => {
                    const t = data.topicByIdx.get(ti);
                    if (!t) return null;
                    return (
                      <Link
                        key={t.id}
                        to={`/sheet?tag=${encodeURIComponent(t.id)}`}
                        className="dh-chip rounded-md px-2.5 py-1 text-xs"
                      >
                        {t.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Personal Notes: Saved Note ABOVE, Input BELOW with website-matching colors */}
          <section className="dh-card space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-ink">Personal Notes</h2>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Saved locally under <code className="font-mono text-ink-muted">{question.id}</code>.
                </p>
              </div>
              {savedNotice && <span className="text-xs font-medium text-easy">{savedNotice}</span>}
            </div>

            {/* Saved Note displayed ABOVE the input */}
            {savedNote && (
              <div className="dh-card-sunken p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-easy">
                    Saved Note
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleEditExisting}
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-ink-secondary transition-colors hover:text-accent"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteNote}
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-ink-secondary transition-colors hover:text-hard"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
                  {savedNote}
                </p>
              </div>
            )}

            {/* Input kept BELOW */}
            <div>
              <label htmlFor="question-notes-input" className="block text-xs font-medium text-ink-secondary">
                {isEditingExisting
                  ? 'Editing saved note'
                  : savedNote
                  ? 'Add another note'
                  : 'Write your notes'}
              </label>
              <textarea
                id="question-notes-input"
                rows={4}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Document your intuition, complexity, or edge cases..."
                className="dh-textarea mt-2 w-full resize-y rounded-xl px-3.5 py-2.5 text-sm leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              {isEditingExisting && (
                <button
                  type="button"
                  onClick={() => {
                    setNotesDraft('');
                    setIsEditingExisting(false);
                  }}
                  className="dh-btn-secondary inline-flex items-center rounded-lg px-3.5 py-2 text-xs font-medium"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={!notesDraft.trim()}
                className="dh-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {isEditingExisting ? 'Update Note' : 'Save Notes'}
              </button>
            </div>
          </section>
        </div>

        {/* Right Sticky Column: Asked at Card */}
        <aside className="lg:sticky lg:top-[84px]">
          <section className="dh-card p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Asked at</h2>
              <span className="text-xs text-ink-secondary tabular-nums">
                {askingCompanies.length || question.companyCount}{' '}
                {(askingCompanies.length || question.companyCount) === 1 ? 'company' : 'companies'} · ★ most often
              </span>
            </div>

            {!questionCompanies ? (
              <LoadingState label="Loading companies..." />
            ) : askingCompanies.length === 0 ? (
              <p className="py-4 text-xs text-ink-muted">No company associations recorded.</p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {askingCompanies.map(({ company }, idx) => {
                  const isTop = idx < topStarCount;
                  return (
                    <Link
                      key={company.id}
                      to={`/companies/${company.id}`}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap ${
                        isTop ? 'dh-chip-star' : 'dh-chip'
                      }`}
                    >
                      {isTop && <Star className="h-3 w-3 shrink-0 fill-current" />}
                      <span>{company.name}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            <p className="mt-4 text-xs leading-relaxed text-ink-muted">
              Click a company to see every problem it asks, in the sheet.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
