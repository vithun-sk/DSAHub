import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Building2, X, ArrowUpDown, ChevronRight } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import { ProgressBar, EmptyState, LoadingState, ErrorState } from '../components/ui/Badges.jsx';

const ALPHABET = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '#'];

function getBucket(name) {
  const ch = (name || '').trim().charAt(0).toUpperCase();
  return ch >= 'A' && ch <= 'Z' ? ch : '#';
}

export function CompaniesPage() {
  const { data, loading, error, retryLoad, companyMappings, ensureCompanyMappings } = useData();
  const { solvedSet } = useProgress();

  const [query, setQuery] = useState('');
  const [letter, setLetter] = useState('ALL');
  const [sortBy, setSortBy] = useState('alpha'); // 'alpha' | 'count' | 'progress'

  useEffect(() => {
    if (data && !companyMappings) {
      ensureCompanyMappings().catch(() => {});
    }
  }, [data, companyMappings, ensureCompanyMappings]);

  // Strictly include ONLY companies that have at least 1 question
  const companiesWithProgress = useMemo(() => {
    if (!data) return [];
    return data.companies
      .filter((c) => c.totalUnique > 0)
      .map((c) => {
        let solved = 0;
        if (companyMappings && companyMappings[c.i]) {
          for (const entry of companyMappings[c.i]) {
            const q = data.questions[entry[0]];
            if (q && solvedSet.has(q.id)) solved++;
          }
        }
        return {
          ...c,
          solved,
          pct: c.totalUnique > 0 ? (solved / c.totalUnique) * 100 : 0,
          bucket: getBucket(c.name),
        };
      });
  }, [data, companyMappings, solvedSet]);

  const availableBuckets = useMemo(() => {
    const s = new Set();
    for (const c of companiesWithProgress) s.add(c.bucket);
    return s;
  }, [companiesWithProgress]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = companiesWithProgress.filter((c) => {
      if (letter !== 'ALL' && c.bucket !== letter) return false;
      if (q && !c.name.toLowerCase().includes(q)) return false;
      return true;
    });

    if (sortBy === 'count') {
      list = [...list].sort((a, b) => b.totalUnique - a.totalUnique || a.name.localeCompare(b.name));
    } else if (sortBy === 'progress') {
      list = [...list].sort((a, b) => b.pct - a.pct || b.solved - a.solved || b.totalUnique - a.totalUnique);
    } else {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
    }
    return list;
  }, [companiesWithProgress, query, letter, sortBy]);

  // Group into categorical alphabetical sections when sorting A–Z; single list when sorting by count/progress
  const groupedSections = useMemo(() => {
    if (sortBy !== 'alpha') {
      return [
        {
          key: sortBy,
          label: sortBy === 'count' ? 'Sorted by Most Questions' : 'Sorted by Highest Progress',
          items: filtered,
        },
      ];
    }
    const map = new Map();
    for (const c of filtered) {
      if (!map.has(c.bucket)) map.set(c.bucket, []);
      map.get(c.bucket).push(c);
    }
    return ALPHABET.filter((k) => map.has(k)).map((k) => ({
      key: k,
      label: k === '#' ? '0–9 & Symbols' : k,
      items: map.get(k),
    }));
  }, [filtered, sortBy]);

  if (loading) return <LoadingState label="Loading companies..." />;
  if (error) return <div className="mx-auto max-w-5xl p-6"><ErrorState message={error} onRetry={retryLoad} /></div>;
  if (!data) return null;

  return (
    <div className="dh-fade-in mx-auto max-w-5xl space-y-5 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-semibold tracking-[-0.025em] text-ink">
            <Building2 className="h-5 w-5 text-accent" />
            Companies
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {companiesWithProgress.length} companies with coding questions (empty companies excluded).
          </p>
        </div>
        <div className="font-mono text-xs text-ink-secondary tabular-nums">
          Showing <strong className="text-ink">{filtered.length}</strong> of {companiesWithProgress.length}
        </div>
      </div>

      {/* Search, Sort & Alphabet Filter Bar */}
      <div className="dh-card space-y-3 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search companies (e.g., Amazon, Google, Oracle, Zoho)..."
              aria-label="Search companies"
              className="dh-input w-full rounded-lg py-2 pl-9 pr-8 text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-2.5 text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 shrink-0 text-ink-muted" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort companies"
              className="dh-select rounded-lg px-3 py-2 text-xs"
            >
              <option value="alpha">Category (A–Z)</option>
              <option value="count">Most Questions</option>
              <option value="progress">Highest Progress</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setLetter('ALL')}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              letter === 'ALL'
                ? 'border-accent-line bg-accent-soft text-accent'
                : 'border-line bg-surface-sunken text-ink-secondary hover:text-ink'
            }`}
          >
            All
          </button>
          {ALPHABET.map((ch) => {
            const exists = availableBuckets.has(ch);
            const active = letter === ch;
            return (
              <button
                key={ch}
                type="button"
                disabled={!exists}
                onClick={() => setLetter(ch)}
                className={`h-7 w-7 rounded-md border text-xs font-medium transition-colors ${
                  active
                    ? 'border-accent-line bg-accent-soft text-accent'
                    : exists
                    ? 'border-line bg-surface-sunken text-ink-secondary hover:border-line-strong hover:text-ink'
                    : 'cursor-not-allowed border-transparent bg-transparent text-ink-muted opacity-30'
                }`}
              >
                {ch}
              </button>
            );
          })}
        </div>
      </div>

      {/* Categorical List Format (NO grid) */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No companies found"
          description="Try clearing your search or selecting a different letter."
        />
      ) : (
        <div className="space-y-4">
          {groupedSections.map((section) => (
            <section
              key={section.key}
              className="overflow-hidden rounded-2xl border border-line bg-surface"
            >
              <header className="flex items-center justify-between border-b border-line bg-surface-sunken px-5 py-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  {section.label}
                </h2>
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                  {section.items.length} {section.items.length === 1 ? 'company' : 'companies'}
                </span>
              </header>

              <ul className="divide-y divide-line">
                {section.items.map((c) => {
                  const totalDiff = c.easy + c.medium + c.hard || 1;
                  return (
                    <li key={c.id}>
                      <Link
                        to={`/companies/${c.id}`}
                        className="group flex flex-col gap-3 px-5 py-3.5 transition-colors hover:bg-surface-hover sm:flex-row sm:items-center sm:justify-between"
                      >
                        {/* Name & Counts */}
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="truncate text-sm font-medium text-ink transition-colors group-hover:text-accent">
                            {c.name}
                          </span>
                          <span className="shrink-0 rounded-md border border-line bg-surface-sunken px-2 py-0.5 font-mono text-[11px] text-ink-secondary tabular-nums">
                            {c.totalUnique} {c.totalUnique === 1 ? 'problem' : 'problems'}
                          </span>
                        </div>

                        {/* Difficulty Breakdown + Progress */}
                        <div className="flex shrink-0 flex-wrap items-center gap-4 sm:gap-5">
                          <div className="hidden items-center gap-3 font-mono text-[13px] font-semibold tabular-nums md:flex">
                            <span className="text-easy">E&nbsp;{c.easy}</span>
                            <span className="text-medium">M&nbsp;{c.medium}</span>
                            <span className="text-hard">H&nbsp;{c.hard}</span>
                          </div>

                          {/* Difficulty Distribution Bar - always shows all segments */}
                          <div className="hidden h-2 w-20 overflow-hidden rounded-full bg-surface-sunken lg:flex">
                            <div style={{ width: `${(c.easy || 0) / totalDiff * 100}%`, backgroundColor: 'var(--easy)' }} />
                            <div style={{ width: `${(c.medium || 0) / totalDiff * 100}%`, backgroundColor: 'var(--medium)' }} />
                            <div style={{ width: `${(c.hard || 0) / totalDiff * 100}%`, backgroundColor: 'var(--hard)' }} />
                          </div>

                          <div className="flex w-28 items-center gap-2">
                            <ProgressBar value={c.solved} max={c.totalUnique} color="var(--easy)" height="h-1.5" />
                            <span className="w-9 text-right font-mono text-[11px] text-ink-muted tabular-nums">
                              {c.pct.toFixed(0)}%
                            </span>
                          </div>

                          <ChevronRight className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
