import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Search, X, SlidersHorizontal, Info } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import { PERIOD_DEFS } from '../services/datasetService.js';
import { QuestionRow } from '../components/ui/QuestionRow.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { NotesModal } from '../components/ui/NotesModal.jsx';
import { ProgressBar, EmptyState, LoadingState, ErrorState } from '../components/ui/Badges.jsx';

export function CompanyDetailPage() {
  const { companyId } = useParams();
  const { data, loading, error, retryLoad, companyMappings, ensureCompanyMappings } = useData();
  const { solvedSet, bookmarkedSet, revisionSet } = useProgress();

  const [selectedPeriod, setSelectedPeriod] = useState('default');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('freq');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [notesQuestion, setNotesQuestion] = useState(null);

  const company = data?.companyById.get(companyId);

  useEffect(() => {
    if (data && !companyMappings) {
      ensureCompanyMappings().catch(() => {});
    }
  }, [data, companyMappings, ensureCompanyMappings]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim().toLowerCase()), 150);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const availablePeriods = useMemo(() => {
    if (!company) return [];
    return PERIOD_DEFS.filter((p) => (company.periods[p.key] || 0) > 0);
  }, [company]);

  useEffect(() => {
    if (!company) return;
    if (availablePeriods.some((p) => p.key === 'all')) {
      setSelectedPeriod('all');
    } else if (availablePeriods.length > 0) {
      setSelectedPeriod(availablePeriods[0].key);
    } else {
      setSelectedPeriod('unique');
    }
    setPage(1);
  }, [company?.id]);

  useEffect(() => {
    setPage(1);
  }, [selectedPeriod, debouncedSearch, difficultyFilter, statusFilter, sortBy, pageSize]);

  const activePeriodIdx = PERIOD_DEFS.findIndex((p) => p.key === selectedPeriod);
  const activePeriodDef = PERIOD_DEFS[activePeriodIdx];

  const allCompanyEntries = useMemo(() => {
    if (!data || !company || !companyMappings) return [];
    const rows = companyMappings[company.i] || [];
    return rows
      .map(([qIdx, bitmask, maxFreq, periodFreqs]) => ({
        question: data.questions[qIdx],
        bitmask,
        maxFreq,
        periodFreqs,
      }))
      .filter((e) => e.question);
  }, [data, company, companyMappings]);

  const totalSolvedInCompany = useMemo(() => {
    let s = 0;
    for (const e of allCompanyEntries) {
      if (solvedSet.has(e.question.id)) s++;
    }
    return s;
  }, [allCompanyEntries, solvedSet]);

  const filteredEntries = useMemo(() => {
    let list = allCompanyEntries;

    if (activePeriodDef) {
      list = list.filter((e) => (e.bitmask & activePeriodDef.bit) !== 0);
    }

    if (difficultyFilter !== 'All') {
      list = list.filter((e) => e.question.difficulty === difficultyFilter);
    }
    if (statusFilter === 'Solved') {
      list = list.filter((e) => solvedSet.has(e.question.id));
    } else if (statusFilter === 'Unsolved') {
      list = list.filter((e) => !solvedSet.has(e.question.id));
    } else if (statusFilter === 'Bookmarked') {
      list = list.filter((e) => bookmarkedSet.has(e.question.id));
    } else if (statusFilter === 'Revision') {
      list = list.filter((e) => revisionSet.has(e.question.id));
    }

    if (debouncedSearch) {
      list = list.filter(
        (e) =>
          e.question.titleLower.includes(debouncedSearch) ||
          e.question.canonicalSlug.includes(debouncedSearch) ||
          e.question.topics.some((t) => t.toLowerCase().includes(debouncedSearch))
      );
    }

    const withFreq = list.map((e) => ({
      ...e,
      displayFreq:
        activePeriodIdx >= 0 && e.periodFreqs[activePeriodIdx] !== null
          ? e.periodFreqs[activePeriodIdx]
          : e.maxFreq,
    }));

    switch (sortBy) {
      case 'acc_desc':
        withFreq.sort((a, b) => (b.question.acceptanceRate ?? -1) - (a.question.acceptanceRate ?? -1));
        break;
      case 'acc_asc':
        withFreq.sort((a, b) => (a.question.acceptanceRate ?? 999) - (b.question.acceptanceRate ?? 999));
        break;
      case 'diff_asc':
        withFreq.sort((a, b) => a.question.diffCode - b.question.diffCode || b.displayFreq - a.displayFreq);
        break;
      case 'diff_desc':
        withFreq.sort((a, b) => b.question.diffCode - a.question.diffCode || b.displayFreq - a.displayFreq);
        break;
      case 'title':
        withFreq.sort((a, b) => a.question.title.localeCompare(b.question.title));
        break;
      case 'freq':
      default:
        withFreq.sort((a, b) => b.displayFreq - a.displayFreq || a.question.title.localeCompare(b.question.title));
        break;
    }

    return withFreq;
  }, [allCompanyEntries, activePeriodDef, activePeriodIdx, difficultyFilter, statusFilter, solvedSet, bookmarkedSet, revisionSet, debouncedSearch, sortBy]);

  if (loading) return <LoadingState label="Loading company details..." />;
  if (error) return <div className="mx-auto max-w-[1520px] p-6"><ErrorState message={error} onRetry={retryLoad} /></div>;

  if (!company) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-ink">Company Not Found</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          No active company matches ID <code className="font-mono text-accent">{companyId}</code>.
        </p>
        <Link
          to="/companies"
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-accent-line"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Companies
        </Link>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filteredEntries.slice((safePage - 1) * pageSize, safePage * pageSize);
  const pct = company.totalUnique > 0 ? (totalSolvedInCompany / company.totalUnique) * 100 : 0;

  return (
    <div className="dh-fade-in mx-auto max-w-[1520px] space-y-5 px-4 py-6 sm:px-6">
      <div className="flex items-center gap-2 text-xs text-ink-secondary">
        <Link to="/companies" className="inline-flex items-center gap-1 transition-colors hover:text-accent">
          <ArrowLeft className="h-3.5 w-3.5" />
          Companies
        </Link>
        <span className="text-ink-muted">/</span>
        <span className="text-ink">{company.name}</span>
      </div>

      {/* Header Summary Card */}
      <section className="dh-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-ink">{company.name}</h1>
            <p className="mt-1 text-sm text-ink-secondary tabular-nums">
              {company.totalUnique} unique questions across {availablePeriods.length} non-empty source period{availablePeriods.length === 1 ? '' : 's'} ({company.rawRows} raw CSV rows deduplicated)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono tabular-nums">
            <div className="dh-badge-easy rounded-lg border px-3 py-1.5">
              Easy: {company.easy}
            </div>
            <div className="dh-badge-medium rounded-lg border px-3 py-1.5">
              Medium: {company.medium}
            </div>
            <div className="dh-badge-hard rounded-lg border px-3 py-1.5">
              Hard: {company.hard}
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={totalSolvedInCompany} max={company.totalUnique} color="var(--easy)" height="h-2" />
          <span className="shrink-0 font-mono text-xs text-ink tabular-nums">
            {totalSolvedInCompany} / {company.totalUnique} ({pct.toFixed(1)}%)
          </span>
        </div>

        {/* Non-empty Period Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          {availablePeriods.map((p) => {
            const active = selectedPeriod === p.key;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => setSelectedPeriod(p.key)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'border-accent-line bg-accent-soft text-accent'
                    : 'border-line bg-surface-sunken text-ink-secondary hover:text-ink'
                }`}
              >
                <span>{p.label}</span>
                <span className="font-mono text-sm tabular-nums">
                  {company.periods[p.key]}
                </span>
              </button>
            );
          })}
          {!company.periods.all && availablePeriods.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-sm text-ink-secondary">
              <Info className="h-4 w-4 text-accent" />
              Source &quot;All&quot; CSV is empty; showing populated period(s).
            </span>
          )}
        </div>

        {/* Filters */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search within ${company.name} questions...`}
              aria-label={`Search ${company.name} questions`}
              className="w-full rounded-lg border border-line bg-surface py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted transition-all duration-200 focus:border-accent focus:ring-2 focus:ring-accent-soft/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            aria-label="Filter by difficulty"
            className="rounded-lg border border-line bg-surface-sunken px-3 py-2.5 text-sm text-ink focus:border-accent"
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
            className="rounded-lg border border-line bg-surface-sunken px-3 py-2.5 text-sm text-ink focus:border-accent"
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
            aria-label="Sort company questions"
            className="rounded-lg border border-line bg-surface-sunken px-3 py-2.5 text-sm text-ink focus:border-accent"
          >
            <option value="freq">Highest Frequency</option>
            <option value="diff_asc">Difficulty (Easy–Hard)</option>
            <option value="diff_desc">Difficulty (Hard–Easy)</option>
            <option value="acc_desc">Acceptance (High–Low)</option>
            <option value="acc_asc">Acceptance (Low–High)</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </section>

      {/* Questions Table */}
      {!companyMappings ? (
        <LoadingState label={`Loading ${company.name} question list...`} />
      ) : filteredEntries.length === 0 ? (
        <EmptyState
          icon={SlidersHorizontal}
          title="No matching questions"
          description="Try relaxing your search query or filters."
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
                  {paged.map((entry, idx) => (
                    <QuestionRow
                      key={entry.question.id}
                      question={entry.question}
                      index={(safePage - 1) * pageSize + idx + 1}
                      sourceFrequency={entry.displayFreq}
                      companyBitmask={entry.bitmask}
                      onOpenNotes={setNotesQuestion}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            currentPage={safePage}
            totalItems={filteredEntries.length}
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
