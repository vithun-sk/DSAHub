import { useEffect, useState } from 'react';
import { X, Save, Trash2, Bookmark, Flag, Pencil } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext.jsx';
import { DifficultyBadge } from './Badges.jsx';

export function NotesModal({ question, onClose }) {
  const { getQuestionState, saveQuestionNotes, toggleBookmark, toggleRevision } = useProgress();
  const qState = getQuestionState(question?.id);
  const [draft, setDraft] = useState('');
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setDraft('');
    setIsEditingExisting(false);
    setSavedNotice('');
  }, [question?.id]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!question) return null;

  const savedNote = (qState.notes || '').trim();

  function handleSave() {
    const clean = draft.trim();
    if (!clean) return;
    const nextValue =
      isEditingExisting || !savedNote
        ? clean
        : `${savedNote}\n\n${clean}`;
    saveQuestionNotes(question.id, nextValue);
    setDraft('');
    setIsEditingExisting(false);
    setSavedNotice('Saved');
    setTimeout(() => setSavedNotice(''), 1600);
  }

  function handleEditExisting() {
    setDraft(qState.notes || '');
    setIsEditingExisting(true);
  }

  function handleDeleteNote() {
    saveQuestionNotes(question.id, '');
    setDraft('');
    setIsEditingExisting(false);
    setSavedNotice('Cleared');
    setTimeout(() => setSavedNotice(''), 1400);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notes-modal-title"
      onClick={onClose}
    >
      <div
        className="dh-modal-in dh-modal-panel dh-card w-full max-w-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 id="notes-modal-title" className="truncate text-base font-semibold text-ink">
              {question.title}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <DifficultyBadge difficulty={question.difficulty} compact />
              <span className="font-mono text-xs text-ink-muted">{question.canonicalSlug}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notes modal"
            className="rounded-lg p-1.5 text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleBookmark(question.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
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
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                qState.revision
                  ? 'dh-badge-hard'
                  : 'dh-btn-secondary text-ink-secondary'
              }`}
            >
              <Flag className="h-3.5 w-3.5" fill={qState.revision ? 'currentColor' : 'none'} />
              {qState.revision ? 'Marked for revision' : 'Mark for revision'}
            </button>
          </div>

          {/* Saved Notes displayed ABOVE the input */}
          {savedNote && (
            <div className="dh-card-sunken p-3.5 mb-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-easy">
                  Saved Note
                </span>
                <div className="flex items-center gap-1.5">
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
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">{savedNote}</p>
            </div>
          )}

          {/* Save Notes button ABOVE textarea */}
          {isEditingExisting ? (
            <div className="mb-3">
              <button
                type="button"
                onClick={() => {
                  setDraft('');
                  setIsEditingExisting(false);
                }}
                className="dh-btn-secondary inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                Cancel Edit
              </button>
            </div>
          ) : (
            <div className="mb-3">
              <button
                type="button"
                onClick={() => setIsEditingExisting(true)}
                className="dh-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                Save Notes
              </button>
            </div>
          )}

          {/* Input kept BELOW */}
          <div>
            <label htmlFor="personal-notes-textarea" className="block text-xs font-medium text-ink-secondary">
              {isEditingExisting
                ? 'Edit saved note'
                : savedNote
                ? 'Add another note'
                : 'Personal Notes (stored locally in your browser)'}
            </label>
            <textarea
              id="personal-notes-textarea"
              rows={5}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write intuition, time/space complexity, edge cases, or mistakes to avoid..."
              className="dh-textarea mt-2 w-full resize-y rounded-xl px-3.5 py-2.5 text-sm leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-easy">{savedNotice}</span>
            <div className="flex items-center gap-2">
              {isEditingExisting && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft('');
                    setIsEditingExisting(false);
                  }}
                  className="dh-btn-secondary inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium"
                >
                  Cancel Edit
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="dh-btn-secondary inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!draft.trim()}
                className="dh-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {isEditingExisting ? 'Update Note' : 'Save Notes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
