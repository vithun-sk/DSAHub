import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react';
import { decodePeriods } from '../../services/datasetService.js';

export function DifficultyBadge({ difficulty, compact = false }) {
  const styles = {
    Easy: 'dh-badge-easy',
    Medium: 'dh-badge-medium',
    Hard: 'dh-badge-hard',
    Unknown: 'text-ink-secondary bg-surface-sunken border-line',
  };
  const cls = styles[difficulty] || styles.Unknown;
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border font-medium whitespace-nowrap tabular-nums transition-transform duration-150 group-hover:scale-[1.03] ${
        compact ? 'px-2.5 py-0.5 text-[11px] leading-tight' : 'px-2.5 py-0.5 text-xs'
      } ${cls}`}
    >
      {difficulty}
    </span>
  );
}

export function PeriodBadges({ bitmask, excludeAll = false }) {
  const periods = decodePeriods(bitmask).filter((p) => !excludeAll || p.key !== 'all');
  if (periods.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {periods.map((p) => (
        <span
          key={p.key}
          className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium leading-none whitespace-nowrap ${
            p.key === '30d'
              ? 'border-accent-line bg-accent-soft text-accent'
              : 'border-line bg-surface-sunken text-ink-secondary'
          }`}
          title={p.label}
        >
          {p.shortLabel}
        </span>
      ))}
    </div>
  );
}

export function ProgressBar({ value = 0, max = 100, color = 'var(--accent)', height = 'h-1.5', className = '' }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={`w-full overflow-hidden rounded-full bg-surface-sunken ${height} ${className}`}>
      <div
        className="h-full rounded-full transition-[width] duration-200 ease-out"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface-sunken px-5 py-9 text-center">
      {Icon && (
        <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted">
          <Icon className="h-4 w-4" />
        </div>
      )}
      <h3 className="text-[13px] font-medium text-ink">{title}</h3>
      {description && <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = 'Loading dataset...' }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-ink-secondary">
      <Loader2 className="h-5 w-5 animate-spin text-accent" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="dh-badge-hard flex min-h-[260px] flex-col items-center justify-center rounded-xl border px-6 py-10 text-center">
      <AlertTriangle className="mb-3 h-7 w-7 text-hard" />
      <h3 className="text-sm font-semibold text-ink">Failed to load data</h3>
      <p className="mt-1 max-w-md text-sm text-ink-secondary">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-line hover:text-accent"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}
