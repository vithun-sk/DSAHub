import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Bookmark,
  Flag,
  Circle,
  Flame,
  CheckCircle2,
  StickyNote,
  Search,
  X,
} from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import { QuestionRow } from '../components/ui/QuestionRow.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { NotesModal } from '../components/ui/NotesModal.jsx';
import { EmptyState, LoadingState, ErrorState } from '../components/ui/Badges.jsx';

const TABS = [
  { id: 'bookmarked', label: 'Bookmarked', icon: Bookmark },
  { id: 'revision', label: 'Marked for Revision', icon: Flag },
  { id: 'notes', label: 'With Notes', icon: StickyNote },
  { id: 'solved', label: 'Recently Solved', icon: CheckCircle2 },
  { id: 'hard', label: 'Hard / Difficult', icon: Flame },
  { id: 'unsolved', label: 'Unsolved', icon: Circle },
];

export function RevisionPage() {
  const { data, loading, error, retryLoad } = useData();
  const {
    solvedSet,
    bookmarkedSet,
    revisionSet,
    notesSet,
    recentlySolved,
  } = useProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'bookmarked';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [notesQuestion, setNotesQuestion] = useState(null);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && TABS.some((x) => x.id === t)) setActiveTab(t);
  }, [searchParams]);

  useEffect(() => {
    setPage(1);
  }, [activeTab, searchQuery, pageSize]);

  const tabCounts = useMemo(() => {
    if (!data) return {};
    return {
      bookmarked: bookmarkedSet.size,
      revision: revisionSet.size,
      notes: notesSet.size,
      solved: solvedSet.size,
      hard: data.questions.filter((q) => q.diffCode === 2).length,
      unsolved: Math.max(0, data.questions.length - solvedSet.size),
    };
  }, [data, bookmarkedSet, revisionSet, notesSet, solvedSet]);

  const list = useMemo(() => {
    if (!data) return [];
    let source = [];
    switch (activeTab) {
      case 'bookmarked':
        source = [...bookmarkedSet].map((s) => data.questionById.get(s)).filter(Boolean);
        break;
      case 'revision':
        source = [...revisionSet].map((s) => data.questionById.get(s)).filter(Boolean);
        break;
      case 'notes':
        source = [...notesSet].map((s) => data.questionById.get(s)).filter(Boolean);
        break;
      case 'solved':
        source = recentlySolved.map((r) => data.questionById.get(r.slug)).filter(Boolean);
        break;
      case 'hard':
        source = data.questions.filter((q) => q.diffCode === 2);
        break;
      case 'unsolved':
        source = data.questions.filter((q) => !solvedSet.has(q.id));
        break;
      default:
        source = [];
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (item) =>
        item.titleLower.includes(q) ||
        item.canonicalSlug.includes(q) ||
        item.topics.some((t) => t.toLowerCase().includes(q))
    );
  }, [data, activeTab, bookmarkedSet, revisionSet, notesSet, recentlySolved, solvedSet, searchQuery]);

  if (loading) return <LoadingState label="Loading revision lists..." />;
  if (error) return <div className="mx-auto max-w-[1520px] p-6"><ErrorState message={error} onRetry={retryLoad} /></div>;
  if (!data) return null;

  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = list.slice((safePage - 1) * pageSize, safePage * pageSize);

  function selectTab(id) {
    setActiveTab(id);
    setSearchParams({ tab: id });
  }

  return (
    <div className="dh-fade-in mx-auto max-w-[1520px] space-y-5 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-ink">My Revision</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Unified workspace for bookmarked problems, revision flags, personal notes, difficult questions, and solved history.
        </p>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectTab(id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                active
                  ? 'border-accent-line bg-accent-soft text-accent'
                  : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              <span className="font-mono text-[11px] tabular-nums opacity-80">
                {(tabCounts[id] ?? 0).toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-ink-muted" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter questions in this revision list..."
          aria-label="Filter revision questions"
          className="w-full rounded-lg border border-line bg-surface py-2 pl-8 pr-8 text-xs text-ink placeholder:text-ink-muted"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-2.5 text-ink-muted hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Table / Empty state */}
      {list.length === 0 ? (
        <EmptyState
          icon={TABS.find((t) => t.id === activeTab)?.icon || Bookmark}
          title={searchQuery ? 'No matching questions' : `No questions in ${TABS.find((t) => t.id === activeTab)?.label}`}
          description={
            searchQuery
              ? 'Try clearing your search query.'
              : 'Use the bookmark, revision flag, solved checkbox, or notes actions in the DSA Sheet or any company page to populate this list.'
          }
          action={
            !searchQuery ? (
              <Link
                to="/sheet"
                className="inline-flex items-center rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                Explore DSA Sheet
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line bg-surface-sunken text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                    <th className="w-12 py-2.5 pl-4 pr-1"><span className="sr-only">Done</span></th>
                    <th className="hidden w-11 py-2.5 pr-2 text-right sm:table-cell">#</th>
                    <th className="py-2.5 pr-3">Question</th>
                    <th className="w-24 py-2.5 pr-3">Difficulty</th>
                    <th className="hidden w-24 py-2.5 pr-3 md:table-cell">Freq</th>
                    <th className="hidden w-20 py-2.5 pr-3 lg:table-cell">Acc.</th>
                    <th className="hidden w-16 py-2.5 pr-3 text-right xl:table-cell">Cos.</th>
                    <th className="w-28 py-2.5 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((q, idx) => (
                    <QuestionRow
                      key={q.id}
                      question={q}
                      index={(safePage - 1) * pageSize + idx + 1}
                      onOpenNotes={setNotesQuestion}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination
            currentPage={safePage}
            totalItems={list.length}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[50, 100]}
          />
        </div>
      )}

      <NotesModal question={notesQuestion} onClose={() => setNotesQuestion(null)} />
    </div>
  );
}
