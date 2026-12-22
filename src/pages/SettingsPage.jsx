import { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Trash2,
  Database,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Sun,
  Moon,
} from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export function SettingsPage() {
  const { data } = useData();
  const {
    solvedCount,
    bookmarkedCount,
    revisionCount,
    notesCount,
    exportProgress,
    importProgress,
    clearAllProgress,
  } = useProgress();
  const { theme, setTheme } = useTheme();

  const fileInputRef = useRef(null);
  const [feedback, setFeedback] = useState(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  function handleExport() {
    const json = exportProgress();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dsahub-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'success', msg: 'Progress backup exported successfully.' });
  }

  function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importProgress(String(reader.result || ''));
      if (res.ok) {
        setFeedback({ type: 'success', msg: 'Progress backup imported and saved locally.' });
      } else {
        setFeedback({ type: 'error', msg: res.error });
      }
    };
    reader.onerror = () => {
      setFeedback({ type: 'error', msg: 'Failed to read the selected file.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleConfirmClear() {
    clearAllProgress();
    setConfirmClearOpen(false);
    setFeedback({ type: 'success', msg: 'All local progress, bookmarks, and notes have been cleared.' });
  }

  const counts = data?.meta?.counts;

  return (
    <div className="dh-fade-in mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-ink">Settings</h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Customize appearance, back up your local browser progress, and inspect dataset integrity statistics.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-xs font-medium ${
            feedback.type === 'success'
              ? 'dh-badge-easy'
              : 'dh-badge-hard'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Appearance / Theme */}
      <section className="dh-card space-y-4 p-6">
        <div>
          <h2 className="text-sm font-semibold text-ink">Appearance</h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Choose between dark and light themes. You can also toggle anytime from the header.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
              theme === 'dark'
                ? 'border-accent-line bg-accent-soft text-accent'
                : 'border-line bg-surface-sunken text-ink-secondary hover:text-ink'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            Dark Theme
          </button>
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
              theme === 'light'
                ? 'border-accent-line bg-accent-soft text-accent'
                : 'border-line bg-surface-sunken text-ink-secondary hover:text-ink'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            Light Theme
          </button>
        </div>
      </section>

      {/* Local Progress Backup */}
      <section className="dh-card space-y-5 p-6">
        <div>
          <h2 className="text-sm font-semibold text-ink">Your Local Progress</h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Stored exclusively in this browser&apos;s local storage. Export anytime to back up or move devices.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Solved', solvedCount, 'var(--easy)'],
            ['Bookmarked', bookmarkedCount, 'var(--accent)'],
            ['Revision Flags', revisionCount, 'var(--hard)'],
            ['Personal Notes', notesCount, 'var(--text)'],
          ].map(([label, val, color]) => (
            <div key={label} className="rounded-xl border border-line bg-surface-sunken p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">{label}</p>
              <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums" style={{ color }}>
                {val}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-line pt-5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON Backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface-sunken px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-line"
          >
            <Upload className="h-3.5 w-3.5 text-accent" />
            Import Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="dh-badge-hard inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium transition-opacity hover:opacity-85 sm:ml-auto"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All Progress
          </button>
        </div>
      </section>

      {/* Dataset Metadata */}
      {counts && (
        <section className="dh-card space-y-4 p-6">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-ink">Dataset Verification Summary</h2>
          </div>
          <p className="text-xs text-ink-secondary">
            Computed from <code className="font-mono text-ink">{data.meta.sourceRepository}</code> (snapshot: {data.meta.sourceUpdatedDate}).
          </p>
          <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
            {[
              ['Total Company Folders', counts.totalCompanyFolders],
              ['Active Companies', counts.validCompanies],
              ['Empty Folders Excluded', counts.emptyCompanies],
              ['Source CSV Files', counts.totalCsvFiles.toLocaleString()],
              ['Header-Only Empty CSVs', counts.emptySourceFiles.toLocaleString()],
              ['Raw CSV Records', counts.rawRecords.toLocaleString()],
              ['Unique Questions', counts.uniqueQuestions.toLocaleString()],
              ['Duplicates Consolidated', counts.duplicatesRemoved.toLocaleString()],
              ['Company-Question Mappings', counts.companyQuestionAssociations.toLocaleString()],
              ['Main DSA Categories', data.categories.length],
              ['Original Topic Tags', counts.topics],
              ['Unclassified (No Tag)', counts.missingTopicQuestions],
            ].map(([label, val]) => (
              <div key={label} className="rounded-lg border border-line bg-surface-sunken p-3.5">
                <p className="text-ink-secondary">{label}</p>
                <p className="mt-1 font-mono text-sm font-semibold text-ink tabular-nums">{val}</p>
              </div>
            ))}
          </div>
          <p className="text-[11px] leading-relaxed text-ink-muted">
            Acceptance rate normalization: {data.meta.acceptanceRateNormalization.note}
          </p>
        </section>
      )}

      {/* Confirmation Modal */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-modal-title"
          onClick={() => setConfirmClearOpen(false)}
        >
          <div
            className="dh-modal-in dh-modal-panel w-full max-w-md rounded-2xl border border-line-strong bg-surface p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-hard" />
              <div>
                <h3 id="clear-modal-title" className="text-sm font-semibold text-ink">
                  Clear all local progress?
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  This permanently deletes all solved statuses, bookmarks, revision flags, and personal notes stored in this browser. Export a backup first if you want to keep a copy.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="rounded-lg border border-line bg-surface-sunken px-3.5 py-2 text-xs font-medium text-ink hover:border-line-strong"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="rounded-lg bg-hard px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Clear Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
