import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Bookmark,
  Flag,
  ArrowRight,
  Building2,
  ExternalLink,
  Clock,
  Sparkles,
  Layers,
} from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import {
  ProgressBar,
  DifficultyBadge,
  EmptyState,
  LoadingState,
  ErrorState,
} from '../components/ui/Badges.jsx';

function ProgressRing({ value = 0, max = 1, size = 84, stroke = 6 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const dashOffset = circumference * (1 - pct);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-sunken)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 320ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-base font-semibold tracking-tight text-ink tabular-nums">
          {(pct * 100).toFixed(0)}%
        </span>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { data, loading, error, retryLoad, companyMappings, ensureCompanyMappings } = useData();
  const {
    progress,
    solvedSet,
    bookmarkedSet,
    revisionSet,
    solvedCount,
    bookmarkedCount,
    revisionCount,
    recentlySolved,
  } = useProgress();

  useEffect(() => {
    if (data && !companyMappings) {
      ensureCompanyMappings().catch(() => {});
    }
  }, [data, companyMappings, ensureCompanyMappings]);

  const metrics = useMemo(() => {
    if (!data) return null;

    const total = data.questions.length;
    const remaining = Math.max(0, total - solvedCount);
    const completionPct = total > 0 ? (solvedCount / total) * 100 : 0;

    let easySolved = 0;
    let mediumSolved = 0;
    let hardSolved = 0;

    for (const slug of solvedSet) {
      const q = data.questionById.get(slug);
      if (!q) continue;
      if (q.diffCode === 0) easySolved++;
      else if (q.diffCode === 1) mediumSolved++;
      else if (q.diffCode === 2) hardSolved++;
    }

    const diffTotals = data.meta.counts.difficultyTotals;

    const categoryProgress = data.categories.map((cat) => {
      const qs = data.questionsByCategoryId.get(cat.id) || [];
      let solved = 0;
      for (const q of qs) {
        if (solvedSet.has(q.id)) solved++;
      }
      return {
        id: cat.id,
        order: cat.order,
        name: cat.name,
        shortName: cat.shortName,
        total: qs.length,
        solved,
        pct: qs.length > 0 ? (solved / qs.length) * 100 : 0,
      };
    });

    const topCompanies = [...data.companies]
      .filter((c) => c.totalUnique > 0)
      .sort((a, b) => b.totalUnique - a.totalUnique)
      .slice(0, 8)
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
        };
      });

    const recentSolvedItems = recentlySolved
      .slice(0, 6)
      .map((r) => ({ ...r, question: data.questionById.get(r.slug) }))
      .filter((r) => r.question);

    const bookmarkedItems = [...bookmarkedSet]
      .slice(0, 6)
      .map((slug) => data.questionById.get(slug))
      .filter(Boolean);

    const revisionItems = [...revisionSet]
      .slice(0, 6)
      .map((slug) => data.questionById.get(slug))
      .filter(Boolean);

    const recentViewedItems = progress.recentViewed
      .map((slug) => data.questionById.get(slug))
      .filter(Boolean)
      .slice(0, 5);

    const starterSuggestions =
      recentViewedItems.length > 0
        ? recentViewedItems
        : data.questions.filter((q) => !solvedSet.has(q.id)).slice(0, 5);

    return {
      total,
      remaining,
      completionPct,
      easySolved,
      mediumSolved,
      hardSolved,
      diffTotals,
      categoryProgress,
      topCompanies,
      recentSolvedItems,
      bookmarkedItems,
      revisionItems,
      starterSuggestions,
      hasRecentViewed: recentViewedItems.length > 0,
    };
  }, [
    data,
    solvedSet,
    solvedCount,
    bookmarkedSet,
    revisionSet,
    recentlySolved,
    progress.recentViewed,
    companyMappings,
  ]);

  if (loading) return <LoadingState label="Loading DSAHub..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-[1440px] p-6">
        <ErrorState message={error} onRetry={retryLoad} />
      </div>
    );
  }
  if (!metrics) return null;

  const diffCards = [
    {
      label: 'Easy',
      solved: metrics.easySolved,
      total: metrics.diffTotals.Easy,
      color: 'var(--easy)',
      dot: 'bg-easy',
    },
    {
      label: 'Medium',
      solved: metrics.mediumSolved,
      total: metrics.diffTotals.Medium,
      color: 'var(--medium)',
      dot: 'bg-medium',
    },
    {
      label: 'Hard',
      solved: metrics.hardSolved,
      total: metrics.diffTotals.Hard,
      color: 'var(--hard)',
      dot: 'bg-hard',
    },
  ];

  return (
    <div className="dh-fade-in mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6">
      {/* Welcome Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[26px]">
            Welcome to DSAHub
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Track your progress across {metrics.total.toLocaleString()} unique questions and {data.meta.counts.validCompanies} companies.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/sheet"
            className="dh-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Open DSA Sheet
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/companies"
            className="dh-btn-secondary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium"
          >
            <Building2 className="h-3.5 w-3.5 text-ink-secondary" />
            Explore Companies
          </Link>
        </div>
      </section>

      {/* Overall Progress & Difficulty Breakdown */}
      <section className="dh-card p-6">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            <ProgressRing value={solvedCount} max={metrics.total} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                Overall Progress
              </p>
              <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className="text-3xl font-semibold tracking-[-0.03em] text-ink">
                  {solvedCount.toLocaleString()}
                </span>
                <span className="text-sm text-ink-secondary">
                  of {metrics.total.toLocaleString()}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
                {metrics.remaining.toLocaleString()} remaining · {bookmarkedCount} bookmarked · {revisionCount} revision
              </p>
            </div>
          </div>

          <div className="grid flex-1 gap-3 sm:grid-cols-3 lg:max-w-[680px]">
            {diffCards.map(({ label, solved, total, color, dot }) => {
              const pct = total > 0 ? (solved / total) * 100 : 0;
              return (
                <div
                  key={label}
                  className="rounded-xl border border-line bg-surface-sunken p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-ink">
                      <span className={`h-2 w-2 rounded-full ${dot}`} />
                      {label}
                    </span>
                    <span className="font-mono text-ink-secondary tabular-nums">
                      {solved}/{total}
                    </span>
                  </div>
                  <ProgressBar
                    value={solved}
                    max={total}
                    color={color}
                    height="h-1.5"
                    className="mt-3"
                  />
                  <p className="mt-2 font-mono text-[11px] text-ink-muted tabular-nums">
                    {pct.toFixed(1)}% solved
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Topic Progress Overview (15 Main Categories) */}
      <section className="dh-card p-6">
        <div className="mb-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold tracking-[-0.01em] text-ink">
              Topic Progress
            </h2>
          </div>
          <Link
            to="/sheet"
            className="inline-flex items-center gap-1 text-xs font-medium text-accent transition-colors hover:text-accent-hover"
          >
            All 15 categories
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {metrics.categoryProgress.map((cat) => (
            <Link
              key={cat.id}
              to={`/sheet?category=${encodeURIComponent(cat.id)}`}
              className="dh-card-interactive group p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="truncate text-[12.5px] font-medium text-ink transition-colors group-hover:text-accent"
                  title={cat.name}
                >
                  {cat.shortName}
                </span>
                <span className="shrink-0 font-mono text-[10px] text-ink-muted tabular-nums">
                  {String(cat.order).padStart(2, '0')}
                </span>
              </div>
              <ProgressBar
                value={cat.solved}
                max={cat.total}
                color="var(--easy)"
                height="h-1"
                className="mt-3"
              />
              <div className="mt-2 flex items-center justify-between font-mono text-[11px] tabular-nums">
                <span className="text-ink-secondary">
                  {cat.solved}/{cat.total}
                </span>
                <span className={cat.solved > 0 ? 'text-easy' : 'text-ink-muted'}>
                  {cat.pct.toFixed(0)}%
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Continue Learning + Company Preparation */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="dh-card p-6 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {metrics.hasRecentViewed ? (
                <Clock className="h-4 w-4 text-accent" />
              ) : (
                <Sparkles className="h-4 w-4 text-accent" />
              )}
              <h2 className="text-sm font-semibold tracking-[-0.01em] text-ink">
                {metrics.hasRecentViewed ? 'Continue Learning' : 'Recommended Starting Points'}
              </h2>
            </div>
            <span className="text-xs text-ink-muted">
              {metrics.hasRecentViewed ? 'Recently viewed' : 'Highest company reach'}
            </span>
          </div>

          <div className="divide-y divide-line">
            {metrics.starterSuggestions.map((q) => (
              <div
                key={q.id}
                className="group -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-surface-hover"
              >
                <div className="min-w-0">
                  <Link
                    to={`/questions/${q.canonicalSlug}`}
                    className="block truncate text-sm font-medium text-ink transition-colors group-hover:text-accent"
                  >
                    {q.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                    {q.companyCount} companies
                    {q.topics.length > 0 ? ` · ${q.topics.slice(0, 2).join(', ')}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <DifficultyBadge difficulty={q.difficulty} compact />
                  <a
                    href={q.leetcodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${q.title} on LeetCode`}
                    className="rounded-md p-1.5 text-ink-muted transition-colors hover:bg-surface-sunken hover:text-accent"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="dh-card p-6 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold tracking-[-0.01em] text-ink">
                Company Preparation
              </h2>
            </div>
            <Link
              to="/companies"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent transition-colors hover:text-accent-hover"
            >
              All {data.meta.counts.validCompanies}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-1.5">
            {metrics.topCompanies.map((c) => (
              <Link
                key={c.id}
                to={`/companies/${c.id}`}
                className="-mx-2 block rounded-lg px-2.5 py-2 transition-colors hover:bg-surface-hover"
              >
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{c.name}</span>
                  <span className="font-mono text-ink-secondary tabular-nums">
                    {c.solved} / {c.totalUnique}
                    <span className="ml-1.5 text-ink-muted">({c.pct.toFixed(0)}%)</span>
                  </span>
                </div>
                <ProgressBar value={c.solved} max={c.totalUnique} color="var(--easy)" height="h-1.5" />
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Personal Activity Strip */}
      <div className="grid gap-5 lg:grid-cols-3">
        {[
          {
            title: 'Recently Solved',
            tab: 'solved',
            icon: CheckCircle2,
            items: metrics.recentSolvedItems.map((r) => r.question),
            emptyTitle: 'No solved questions yet',
            emptyDesc: 'Mark problems complete as you practice in the DSA Sheet.',
          },
          {
            title: 'Bookmarked',
            tab: 'bookmarked',
            icon: Bookmark,
            items: metrics.bookmarkedItems,
            emptyTitle: 'No bookmarks yet',
            emptyDesc: 'Save key problems for quick access before interviews.',
          },
          {
            title: 'Marked for Revision',
            tab: 'revision',
            icon: Flag,
            items: metrics.revisionItems,
            emptyTitle: 'Revision queue is empty',
            emptyDesc: 'Flag tricky problems to revisit them later.',
          },
        ].map(({ title, tab, icon, items, emptyTitle, emptyDesc }) => (
          <section key={tab} className="dh-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-[-0.01em] text-ink">{title}</h2>
              <Link
                to={`/revision?tab=${tab}`}
                className="text-xs font-medium text-accent transition-colors hover:text-accent-hover"
              >
                View all
              </Link>
            </div>
            {items.length === 0 ? (
              <EmptyState icon={icon} title={emptyTitle} description={emptyDesc} />
            ) : (
              <div className="divide-y divide-line">
                {items.map((q) => (
                  <Link
                    key={q.id}
                    to={`/questions/${q.canonicalSlug}`}
                    className="flex items-center justify-between gap-2 py-2.5 text-sm text-ink-secondary transition-colors hover:text-accent"
                  >
                    <span className="truncate text-ink">{q.title}</span>
                    <DifficultyBadge difficulty={q.difficulty} compact />
                  </Link>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
