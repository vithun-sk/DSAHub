import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  ChevronRight,
  Building2,
  SlidersHorizontal,
  X,
  PanelLeft,
  PanelRight,
  Bookmark,
  Flag,
  CheckCircle2,
  Circle,
  Tag,
  Layers,
} from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import { QuestionRow } from '../components/ui/QuestionRow.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { NotesModal } from '../components/ui/NotesModal.jsx';
import { ProgressBar, EmptyState, LoadingState, ErrorState } from '../components/ui/Badges.jsx';

const STUDY_LISTS = [
  { id: 'all', label: 'All Categories', icon: Layers },
  { id: 'unsolved', label: 'Unsolved', icon: Circle },
  { id: 'solved', label: 'Solved', icon: CheckCircle2 },
  { id: 'bookmarked', label: 'Bookmarked', icon: Bookmark },
  { id: 'revision', label: 'Marked for Revision', icon: Flag },
  { id: 'unclassified', label: 'Unclassified (No Tag)', icon: Tag },
];

const UNCLASSIFIED_ID = '__unclassified__';

function sortQuestions(list, sortBy) {
  const arr = [...list];
  switch (sortBy) {
    case 'freq':
      arr.sort((a, b) => (b.frequency ?? -1) - (a.frequency ?? -1) || b.companyCount - a.companyCount || a.title.localeCompare(b.title));
      break;
    case 'acc_desc':
      arr.sort((a, b) => (b.acceptanceRate ?? -1) - (a.acceptanceRate ?? -1) || a.title.localeCompare(b.title));
      break;
    case 'acc_asc':
      arr.sort((a, b) => (a.acceptanceRate ?? 999) - (b.acceptanceRate ?? 999) || a.title.localeCompare(b.title));
      break;
    case 'diff_asc':
      arr.sort((a, b) => a.diffCode - b.diffCode || b.companyCount - a.companyCount || a.title.localeCompare(b.title));
      break;
    case 'diff_desc':
      arr.sort((a, b) => b.diffCode - a.diffCode || b.companyCount - a.companyCount || a.title.localeCompare(b.title));
      break;
    case 'title':
      arr.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'companies':
    default:
      arr.sort((a, b) => b.companyCount - a.companyCount || (b.frequency ?? -1) - (a.frequency ?? -1) || a.title.localeCompare(b.title));
      break;
  }
  return arr;
}

function scrollElementIntoViewRespectingMotion(el) {
  if (!el) return;
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
}

export function DsaSheetPage() {
  const { data, loading, error, retryLoad, companyMappings, ensureCompanyMappings } = useData();
  const { solvedSet, bookmarkedSet, revisionSet, solvedCount, bookmarkedCount, revisionCount } = useProgress();
  const [searchParams, setSearchParams] = useSearchParams();

  // Single-open accordion state (string | null). Initialized strictly once so closing never snaps open.
  const hasInitializedRef = useRef(false);
  const categoryCardRefs = useRef(new Map());

  const [expandedCategoryId, setExpandedCategoryId] = useState(null);
  const [selectedList, setSelectedList] = useState('all');
  const [selectedTagId, setSelectedTagId] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('companies');
  const [companySearch, setCompanySearch] = useState('');

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);

  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);
  const [notesQuestion, setNotesQuestion] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim().toLowerCase()), 150);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Categorical mode is always the default; study-list / tag filters show filtered list view cleanly.
  const isFilteredListMode =
    Boolean(selectedTagId) ||
    ['unsolved', 'solved', 'bookmarked', 'revision'].includes(selectedList);

  useEffect(() => {
    if (!data) return;
    const catParam = searchParams.get('category') || '';
    const tagParam = searchParams.get('tag') || '';
    const listParam = searchParams.get('list') || '';

    if (catParam && data.categoryById.has(catParam)) {
      setSelectedList('all');
      setSelectedTagId('');
      setExpandedCategoryId(catParam);
      setPage(1);
      hasInitializedRef.current = true;
      requestAnimationFrame(() => {
        scrollElementIntoViewRespectingMotion(categoryCardRefs.current.get(catParam));
      });
      return;
    }

    if (tagParam && data.topicById.has(tagParam)) {
      setSelectedTagId(tagParam);
      setSelectedList('all');
      setPage(1);
      hasInitializedRef.current = true;
      return;
    }

    if (listParam && STUDY_LISTS.some((l) => l.id === listParam)) {
      setSelectedList(listParam);
      setSelectedTagId('');
      if (listParam === 'unclassified') {
        setExpandedCategoryId(UNCLASSIFIED_ID);
      }
      setPage(1);
      hasInitializedRef.current = true;
      return;
    }

    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      const firstCat = data.categories[0];
      if (firstCat) setExpandedCategoryId(firstCat.id);
    }
  }, [data, searchParams]);

  useEffect(() => {
    if (data && !companyMappings) {
      ensureCompanyMappings().catch(() => {});
    }
  }, [data, companyMappings, ensureCompanyMappings]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, difficultyFilter, statusFilter, sortBy, selectedList, selectedTagId, pageSize, expandedCategoryId]);

  const categorySolvedCounts = useMemo(() => {
    if (!data) return new Map();
    const map = new Map();
    for (const cat of data.categories) {
      const qs = data.questionsByCategoryId.get(cat.id) || [];
      let solved = 0;
      for (const q of qs) {
        if (solvedSet.has(q.id)) solved++;
      }
      map.set(cat.id, solved);
    }
    return map;
  }, [data, solvedSet]);

  const unclassifiedSolvedCount = useMemo(() => {
    if (!data) return 0;
    let s = 0;
    for (const q of data.untaggedQuestions) {
      if (solvedSet.has(q.id)) s++;
    }
    return s;
  }, [data, solvedSet]);

  const matchesFilters = useMemo(() => {
    return (q) => {
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      if (statusFilter === 'Solved' && !solvedSet.has(q.id)) return false;
      if (statusFilter === 'Unsolved' && solvedSet.has(q.id)) return false;
      if (statusFilter === 'Bookmarked' && !bookmarkedSet.has(q.id)) return false;
      if (statusFilter === 'Revision' && !revisionSet.has(q.id)) return false;
      if (debouncedSearch) {
        const hit =
          q.titleLower.includes(debouncedSearch) ||
          q.canonicalSlug.includes(debouncedSearch) ||
          q.topics.some((t) => t.toLowerCase().includes(debouncedSearch));
        if (!hit) return false;
      }
      return true;
    };
  }, [difficultyFilter, statusFilter, solvedSet, bookmarkedSet, revisionSet, debouncedSearch]);

  const hasActiveFilter =
    difficultyFilter !== 'All' || statusFilter !== 'All' || Boolean(debouncedSearch);

  const categoryGroups = useMemo(() => {
    if (!data) return [];
    return data.categories.map((cat) => {
      const allQs = data.questionsByCategoryId.get(cat.id) || [];
      const filteredQs = hasActiveFilter ? allQs.filter(matchesFilters) : allQs;
      return {
        id: cat.id,
        order: cat.order,
        name: cat.name,
        description: cat.description,
        tagCount: cat.tags.length,
        total: allQs.length,
        solved: categorySolvedCounts.get(cat.id) || 0,
        filteredQs,
        filteredCount: filteredQs.length,
      };
    });
  }, [data, hasActiveFilter, matchesFilters, categorySolvedCounts]);

  const visibleCategoryGroups = useMemo(() => {
    return hasActiveFilter ? categoryGroups.filter((g) => g.filteredCount > 0) : categoryGroups;
  }, [categoryGroups, hasActiveFilter]);

  const unclassifiedFilteredQs = useMemo(() => {
    if (!data) return [];
    return hasActiveFilter ? data.untaggedQuestions.filter(matchesFilters) : data.untaggedQuestions;
  }, [data, hasActiveFilter, matchesFilters]);

  const filteredListQuestions = useMemo(() => {
    if (!data || !isFilteredListMode) return [];
    let source = data.questions;
    if (selectedTagId) {
      const tag = data.topicById.get(selectedTagId);
      source = tag ? data.questionsByTopicIdx[tag.i] : [];
    } else if (selectedList === 'unsolved') {
      source = data.questions.filter((q) => !solvedSet.has(q.id));
    } else if (selectedList === 'solved') {
      source = data.questions.filter((q) => solvedSet.has(q.id));
    } else if (selectedList === 'bookmarked') {
      source = data.questions.filter((q) => bookmarkedSet.has(q.id));
    } else if (selectedList === 'revision') {
      source = data.questions.filter((q) => revisionSet.has(q.id));
    }
    return sortQuestions(source.filter(matchesFilters), sortBy);
  }, [data, isFilteredListMode, selectedTagId, selectedList, solvedSet, bookmarkedSet, revisionSet, matchesFilters, sortBy]);

  // Only companies with at least 1 question
  const sidebarCompanies = useMemo(() => {
    if (!data) return [];
    const activeCompanies = data.companies.filter((c) => c.totalUnique > 0);
    const q = companySearch.trim().toLowerCase();
    const list = q
      ? activeCompanies.filter((c) => c.name.toLowerCase().includes(q))
      : [...activeCompanies].sort((a, b) => b.totalUnique - a.totalUnique);
    return list.slice(0, q ? 60 : 40);
  }, [data, companySearch]);

  if (loading) return <LoadingState label="Loading DSAHub Sheet..." />;
  if (error) return <div className="mx-auto max-w-[1520px] p-6"><ErrorState message={error} onRetry={retryLoad} /></div>;
  if (!data) return null;

  function handleAccordionToggle(categoryId) {
    const isClosing = expandedCategoryId === categoryId;
    const next = isClosing ? null : categoryId;
    setExpandedCategoryId(next);
    setPage(1);

    if (isClosing) {
      if (
        searchParams.get('category') === categoryId ||
        (categoryId === UNCLASSIFIED_ID && searchParams.get('list') === 'unclassified')
      ) {
        setSearchParams({}, { replace: true });
      }
    } else {
      if (categoryId === UNCLASSIFIED_ID) {
        setSearchParams({ list: 'unclassified' }, { replace: true });
      } else if (searchParams.has('category') || searchParams.has('list')) {
        setSearchParams({ category: categoryId }, { replace: true });
      }
      requestAnimationFrame(() => {
        setTimeout(() => {
          scrollElementIntoViewRespectingMotion(categoryCardRefs.current.get(categoryId));
        }, 60);
      });
    }
  }

  function handleSidebarCategorySelect(categoryId) {
    setSelectedList('all');
    setSelectedTagId('');
    setExpandedCategoryId(categoryId);
    setPage(1);
    setSearchParams({ category: categoryId }, { replace: true });
    setLeftDrawerOpen(false);
    requestAnimationFrame(() => {
      setTimeout(() => {
        scrollElementIntoViewRespectingMotion(categoryCardRefs.current.get(categoryId));
      }, 60);
    });
  }

  function selectStudyList(listId) {
    setSelectedList(listId);
    setSelectedTagId('');
    setPage(1);
    if (listId === 'all') {
      setSearchParams({}, { replace: true });
    } else if (listId === 'unclassified') {
      setExpandedCategoryId(UNCLASSIFIED_ID);
      setSearchParams({ list: 'unclassified' }, { replace: true });
      requestAnimationFrame(() => {
        setTimeout(() => {
          scrollElementIntoViewRespectingMotion(categoryCardRefs.current.get(UNCLASSIFIED_ID));
        }, 60);
      });
    } else {
      setSearchParams({ list: listId }, { replace: true });
    }
    setLeftDrawerOpen(false);
  }

  function getCompanySolved(cIdx) {
    if (!companyMappings || !companyMappings[cIdx]) return 0;
    let count = 0;
    for (const entry of companyMappings[cIdx]) {
      const q = data.questions[entry[0]];
      if (q && solvedSet.has(q.id)) count++;
    }
    return count;
  }

  const activeTagObj = selectedTagId ? data.topicById.get(selectedTagId) : null;
  const activeHeading = activeTagObj
    ? `Tag: ${activeTagObj.name}`
    : selectedList === 'all'
    ? 'DSA Sheet'
    : STUDY_LISTS.find((l) => l.id === selectedList)?.label || 'DSA Sheet';

  const listCounts = {
    all: data.questions.length,
    unsolved: Math.max(0, data.questions.length - solvedCount),
    solved: solvedCount,
    bookmarked: bookmarkedCount,
    revision: revisionCount,
    unclassified: data.untaggedQuestions.length,
  };

  const totalListPages = Math.max(1, Math.ceil(filteredListQuestions.length / pageSize));
  const safeListPage = Math.min(page, totalListPages);
  const pagedListQuestions = filteredListQuestions.slice(
    (safeListPage - 1) * pageSize,
    safeListPage * pageSize
  );

  const LeftSidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-line pb-3.5">
        <h2 className="mb-2 px-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Study Lists
        </h2>
        <div className="space-y-0.5">
          {STUDY_LISTS.map(({ id, label, icon: Icon }) => {
            const active =
              !activeTagObj &&
              selectedList === id &&
              (id !== 'all' || !expandedCategoryId);
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectStudyList(id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                  active
                    ? 'border-accent-line bg-accent-soft text-accent'
                    : 'border-transparent text-ink-secondary hover:bg-surface-hover hover:text-ink'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
                <span className="shrink-0 font-mono text-[11px] tabular-nums opacity-80">
                  {listCounts[id].toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col pt-3.5">
        <h2 className="mb-2 px-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Categories (15)
        </h2>
        <div className="thin-scroll flex-1 space-y-0.5 overflow-y-auto pr-1">
          {data.categories.map((cat) => {
            const solved = categorySolvedCounts.get(cat.id) || 0;
            const isActive = !isFilteredListMode && expandedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSidebarCategorySelect(cat.id)}
                className={`block w-full rounded-lg border px-2.5 py-2 text-left transition-colors ${
                  isActive
                    ? 'border-accent-line bg-accent-soft'
                    : 'border-transparent hover:bg-surface-hover'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`truncate ${isActive ? 'font-medium text-accent' : 'text-ink'}`}>
                    <span className="mr-1.5 font-mono text-[10px] text-ink-muted tabular-nums">
                      {String(cat.order).padStart(2, '0')}
                    </span>
                    {cat.shortName}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-ink-secondary tabular-nums">
                    {solved}/{cat.count}
                  </span>
                </div>
                {solved > 0 && (
                  <ProgressBar value={solved} max={cat.count} color="var(--easy)" height="h-1" className="mt-1.5" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const RightSidebarContent = (
    <div className="flex h-full flex-col">
      <div className="mb-2.5 flex items-center justify-between px-1.5">
        <h2 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          <Building2 className="h-3.5 w-3.5" />
          Companies ({data.companies.length})
        </h2>
        <Link to="/companies" className="text-[11px] font-medium text-accent hover:underline">
          View all
        </Link>
      </div>
      <div className="relative mb-2.5">
        <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-ink-muted" />
        <input
          type="text"
          value={companySearch}
          onChange={(e) => setCompanySearch(e.target.value)}
          placeholder="Search companies..."
          aria-label="Search companies sidebar"
          className="w-full rounded-lg border border-line bg-surface-sunken py-1.5 pl-8 pr-2.5 text-xs text-ink placeholder:text-ink-muted"
        />
      </div>
      <div className="thin-scroll flex-1 space-y-0.5 overflow-y-auto pr-1">
        {sidebarCompanies.map((c) => {
          const solved = getCompanySolved(c.i);
          return (
            <Link
              key={c.id}
              to={`/companies/${c.id}`}
              className="block rounded-lg border border-transparent px-2.5 py-1.5 transition-colors hover:border-line hover:bg-surface-hover"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-ink">{c.name}</span>
                <span className="shrink-0 font-mono text-[11px] text-ink-secondary tabular-nums">
                  {solved > 0 ? `${solved}/` : ''}{c.totalUnique}
                </span>
              </div>
              {solved > 0 && (
                <ProgressBar value={solved} max={c.totalUnique} color="var(--easy)" height="h-1" className="mt-1" />
              )}
            </Link>
          );
        })}
        {sidebarCompanies.length === 0 && (
          <p className="px-2 py-4 text-center text-xs text-ink-muted">No companies match.</p>
        )}
      </div>
    </div>
  );

  function renderCategoryAccordionCard(
    { id, order, name, description, tagCount, total, solved, filteredQs, filteredCount },
    isUnclassified = false
  ) {
    const isOpen = expandedCategoryId === id;
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    const sorted = isOpen ? sortQuestions(filteredQs, sortBy) : [];
    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const paged = isOpen ? sorted.slice((safePage - 1) * pageSize, safePage * pageSize) : [];

    return (
      <div
        key={id}
        ref={(el) => {
          if (el) categoryCardRefs.current.set(id, el);
          else categoryCardRefs.current.delete(id);
        }}
        className={`scroll-mt-[80px] overflow-hidden rounded-2xl border bg-surface transition-colors ${
          isOpen ? 'border-accent-line' : 'border-line hover:border-line-strong'
        }`}
      >
        <button
          type="button"
          onClick={() => handleAccordionToggle(id)}
          aria-expanded={isOpen}
          aria-controls={`panel-${id}`}
          className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
            isOpen ? 'bg-accent-soft' : 'hover:bg-surface-hover'
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] tabular-nums transition-colors ${
                isOpen
                  ? 'border-accent-line bg-accent-soft text-accent'
                  : 'border-line bg-surface-sunken text-ink-secondary'
              }`}
            >
              {isUnclassified ? '—' : String(order).padStart(2, '0')}
            </span>
            <ChevronRight
              className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                isOpen ? 'rotate-90 text-accent' : 'text-ink-muted'
              }`}
            />
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-ink">{name}</h2>
              <p className="mt-0.5 truncate text-[11.5px] text-ink-secondary tabular-nums">
                {solved} solved · {Math.max(0, total - solved)} unsolved
                {!isUnclassified ? ` · ${tagCount} source tags` : ''}
                {filteredCount !== total ? ` · ${filteredCount} matching` : ''}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden w-24 sm:block">
              <ProgressBar
                value={solved}
                max={total}
                color={solved === total && total > 0 ? 'var(--easy)' : 'var(--accent)'}
                height="h-1.5"
              />
            </div>
            <span className="w-[82px] text-right font-mono text-xs text-ink-secondary tabular-nums">
              {solved}/{total} ({pct}%)
            </span>
          </div>
        </button>

        <div id={`panel-${id}`} className="dh-accordion-panel" data-open={isOpen ? 'true' : 'false'}>
          <div className="dh-accordion-inner">
            {isOpen && (
              <div className="border-t border-line">
                {description && (
                  <p className="border-b border-line bg-surface-sunken px-4 py-2 text-xs text-ink-secondary">
                    {description}
                  </p>
                )}
                {sorted.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-ink-secondary">
                    No questions match your current filters in this category.
                  </div>
                ) : (
                  <>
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
                    {sorted.length > pageSize && (
                      <div className="border-t border-line bg-surface-sunken p-3">
                        <Pagination
                          currentPage={safePage}
                          totalItems={sorted.length}
                          pageSize={pageSize}
                          onPageChange={(nextPage) => {
                            setPage(nextPage);
                            scrollElementIntoViewRespectingMotion(categoryCardRefs.current.get(id));
                          }}
                          onPageSizeChange={setPageSize}
                          pageSizeOptions={[50, 100]}
                        />
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dh-fade-in mx-auto max-w-[1520px] px-4 py-6 sm:px-6">
      <div className="grid gap-5 lg:grid-cols-[252px_minmax(0,1fr)] xl:grid-cols-[252px_minmax(0,1fr)_248px]">
        {/* Left Sidebar */}
        <aside className="hidden lg:block">
          <div className="dh-card sticky top-[80px] flex h-[calc(100vh-104px)] flex-col p-3.5">
            {LeftSidebarContent}
          </div>
        </aside>

        {/* Central Content */}
        <section className="min-w-0 space-y-4">
          <div className="dh-card p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-lg font-semibold tracking-[-0.02em] text-ink">
                    {activeHeading}
                  </h1>
                  {(selectedTagId || selectedList !== 'all') && (
                    <button
                      type="button"
                      onClick={() => selectStudyList('all')}
                      className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-sunken px-2 py-0.5 text-[11px] text-ink-secondary transition-colors hover:text-accent"
                    >
                      <X className="h-3 w-3" />
                      Back to categories
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs text-ink-secondary tabular-nums">
                  {isFilteredListMode
                    ? `${filteredListQuestions.length.toLocaleString()} matching questions · ${pageSize} per page`
                    : `15 structured categories covering ${data.questions.length.toLocaleString()} unique questions (${solvedCount} solved)`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 lg:hidden xl:hidden">
                <button
                  type="button"
                  onClick={() => setLeftDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-sunken px-2.5 py-1.5 text-xs font-medium text-ink lg:hidden"
                >
                  <PanelLeft className="h-3.5 w-3.5 text-accent" />
                  Categories
                </button>
                <button
                  type="button"
                  onClick={() => setRightDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-sunken px-2.5 py-1.5 text-xs font-medium text-ink xl:hidden"
                >
                  <PanelRight className="h-3.5 w-3.5 text-accent" />
                  Companies
                </button>
              </div>
            </div>

            <div className="mt-3.5 flex items-center gap-3">
              <ProgressBar value={solvedCount} max={data.questions.length} color="var(--easy)" height="h-1.5" />
              <span className="shrink-0 font-mono text-xs text-ink-secondary tabular-nums">
                {((solvedCount / data.questions.length) * 100).toFixed(1)}%
              </span>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-ink-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search question title, slug, or tag..."
                  aria-label="Search DSA questions"
                  className="dh-input w-full rounded-lg py-2 pl-8 pr-8 text-xs"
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

              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                aria-label="Filter by difficulty"
                className="dh-select rounded-lg px-2.5 py-2 text-xs"
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="dh-select rounded-lg px-2.5 py-2 text-xs"
              >
                <option value="All">All Status</option>
                <option value="Solved">Solved</option>
                <option value="Unsolved">Unsolved</option>
                <option value="Bookmarked">Bookmarked</option>
                <option value="Revision">Marked for Revision</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort questions"
                className="dh-select rounded-lg px-2.5 py-2 text-xs"
              >
                <option value="companies">Most Companies</option>
                <option value="freq">Highest Frequency</option>
                <option value="acc_desc">Acceptance (High–Low)</option>
                <option value="acc_asc">Acceptance (Low–High)</option>
                <option value="diff_asc">Difficulty (Easy–Hard)</option>
                <option value="diff_desc">Difficulty (Hard–Easy)</option>
                <option value="title">Title (A–Z)</option>
              </select>
            </div>
          </div>

          {/* Categorical View (default) */}
          {!isFilteredListMode ? (
            <div className="space-y-2.5">
              {visibleCategoryGroups.length === 0 && unclassifiedFilteredQs.length === 0 ? (
                <EmptyState
                  icon={SlidersHorizontal}
                  title="No matching categories or questions"
                  description="Try relaxing your search query, difficulty, or status filter."
                />
              ) : (
                <>
                  {visibleCategoryGroups.map((group) => renderCategoryAccordionCard(group, false))}

                  {data.untaggedQuestions.length > 0 &&
                    (!hasActiveFilter || unclassifiedFilteredQs.length > 0) && (
                      <div className="pt-3">
                        <div className="mb-2 flex items-center gap-2 px-1">
                          <Tag className="h-3.5 w-3.5 text-ink-muted" />
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                            Unclassified Source Questions (No Original Topic Tag)
                          </span>
                        </div>
                        {renderCategoryAccordionCard(
                          {
                            id: UNCLASSIFIED_ID,
                            order: 0,
                            name: 'Unclassified (No Topic Tag)',
                            description:
                              'Questions without topic tags in the source dataset.',
                            tagCount: 0,
                            total: data.untaggedQuestions.length,
                            solved: unclassifiedSolvedCount,
                            filteredQs: unclassifiedFilteredQs,
                            filteredCount: unclassifiedFilteredQs.length,
                          },
                          true
                        )}
                      </div>
                    )}
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredListQuestions.length === 0 ? (
                <EmptyState
                  icon={SlidersHorizontal}
                  title="No questions match your filters"
                  description="Try clearing the search query or changing the selected difficulty/status filter."
                />
              ) : (
                <>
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
                          {pagedListQuestions.map((q, idx) => (
                            <QuestionRow
                              key={q.id}
                              question={q}
                              index={(safeListPage - 1) * pageSize + idx + 1}
                              onOpenNotes={setNotesQuestion}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <Pagination
                    currentPage={safeListPage}
                    totalItems={filteredListQuestions.length}
                    pageSize={pageSize}
                    onPageChange={setPage}
                    onPageSizeChange={setPageSize}
                    pageSizeOptions={[50, 100]}
                  />
                </>
              )}
            </div>
          )}
        </section>

        {/* Right Sidebar */}
        <aside className="hidden xl:block">
          <div className="dh-card sticky top-[80px] flex h-[calc(100vh-104px)] flex-col p-3.5">
            {RightSidebarContent}
          </div>
        </aside>
      </div>

      {/* Mobile Drawers */}
      {leftDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setLeftDrawerOpen(false)}
        >
          <div
            className="flex h-full w-80 max-w-[85vw] flex-col border-r border-line bg-surface p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">Categories &amp; Lists</span>
              <button
                type="button"
                onClick={() => setLeftDrawerOpen(false)}
                aria-label="Close categories drawer"
                className="rounded-lg p-1 text-ink-secondary hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{LeftSidebarContent}</div>
          </div>
        </div>
      )}

      {rightDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm xl:hidden"
          onClick={() => setRightDrawerOpen(false)}
        >
          <div
            className="flex h-full w-80 max-w-[85vw] flex-col border-l border-line bg-surface p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">Companies</span>
              <button
                type="button"
                onClick={() => setRightDrawerOpen(false)}
                aria-label="Close companies drawer"
                className="rounded-lg p-1 text-ink-secondary hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{RightSidebarContent}</div>
          </div>
        </div>
      )}

      <NotesModal question={notesQuestion} onClose={() => setNotesQuestion(null)} />
    </div>
  );
}
