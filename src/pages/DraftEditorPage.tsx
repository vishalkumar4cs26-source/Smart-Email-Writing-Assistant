import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Eraser,
  FolderOpen,
  Loader2,
  PenSquare,
  RefreshCw,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DemoNotice } from '../components/DemoNotice';
import {
  EMAIL_LENGTHS,
  EmailDraft,
  EmailLength,
  FIELD_LIMITS,
  PageId,
} from '../types/email';
import { countWords, formatRelativeTime } from '../utils/formatters';

interface DraftEditorPageProps {
  draft: EmailDraft | null;
  hasUnsavedChanges: boolean;
  hasManualEdits: boolean;
  draftVersion: number;
  isRegenerating: boolean;
  isSaving: boolean;
  isCloudSignedIn: boolean;
  onChangeSubject: (subject: string) => void;
  onChangeBody: (body: string) => void;
  onSaveDraft: () => Promise<void>;
  onCopyEmail: () => Promise<boolean>;
  onRegenerateDraft: (targetLength?: EmailLength) => Promise<void>;
  onBackToCompose: () => void;
  onClearDraft: () => void;
  onNavigate: (page: PageId) => void;
}

const CHECKLIST_ITEMS = [
  'Replaced placeholders like [Last Name] or [Coordinator Name]',
  'Added course code, section number, or club title if needed',
  'Verified dates, times, and promised attachments in my inbox',
];

export function DraftEditorPage({
  draft,
  hasUnsavedChanges,
  hasManualEdits,
  draftVersion,
  isRegenerating,
  isSaving,
  isCloudSignedIn,
  onChangeSubject,
  onChangeBody,
  onSaveDraft,
  onCopyEmail,
  onRegenerateDraft,
  onBackToCompose,
  onClearDraft,
  onNavigate,
}: DraftEditorPageProps) {
  const [copiedRecently, setCopiedRecently] = useState(false);
  const [checkedItems, setCheckedItems] = useState<boolean[]>([false, false, false]);
  const [pendingAction, setPendingAction] = useState<
    null | { type: 'clear' } | { type: 'regenerate'; length?: EmailLength } | { type: 'back' }
  >(null);

  if (!draft) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <PenSquare className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            No active draft open
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            Generate a new email draft from the Compose page or open one of your saved drafts
            to start editing.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('compose')}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-800 whitespace-nowrap"
            >
              <PenSquare className="h-4 w-4" aria-hidden="true" />
              <span>Compose New Email</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('saved')}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              <span>Open Saved Drafts</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const wordCount = countWords(draft.body);
  const charCount = draft.body.length;
  const readSeconds = Math.max(15, Math.round((wordCount / 200) * 60));

  const toggleChecklist = (index: number) => {
    setCheckedItems((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  const handleCopyClick = async () => {
    const ok = await onCopyEmail();
    if (ok) {
      setCopiedRecently(true);
      window.setTimeout(() => setCopiedRecently(false), 2200);
    }
  };

  const handleRegenerateClick = (targetLength?: EmailLength) => {
    if (isRegenerating) return;
    if (hasManualEdits) {
      setPendingAction({ type: 'regenerate', length: targetLength });
    } else {
      void onRegenerateDraft(targetLength);
    }
  };

  const handleBackClick = () => {
    if (hasUnsavedChanges) {
      setPendingAction({ type: 'back' });
    } else {
      onBackToCompose();
    }
  };

  const handleClearClick = () => {
    if (draft.subject.trim() || draft.body.trim()) {
      setPendingAction({ type: 'clear' });
    } else {
      onClearDraft();
    }
  };

  const handleConfirmPendingAction = () => {
    const action = pendingAction;
    setPendingAction(null);
    if (!action) return;
    if (action.type === 'clear') {
      onClearDraft();
    } else if (action.type === 'regenerate') {
      void onRegenerateDraft(action.length);
    } else if (action.type === 'back') {
      onBackToCompose();
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Your Email Draft
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-600">
            <span>
              Recipient:{' '}
              <strong className="font-semibold text-slate-900">
                {draft.recipient_role}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              Tone: <strong className="font-semibold text-slate-900">{draft.tone}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              Size: <strong className="font-semibold text-slate-900">{draft.length}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Version {draftVersion}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span
              className={`font-medium ${
                hasUnsavedChanges ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {hasUnsavedChanges
                ? 'Unsaved changes'
                : `Saved ${formatRelativeTime(draft.updated_at)}`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => handleRegenerateClick()}
            disabled={isRegenerating}
            title="Generate a fresh new draft"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-800 transition-colors hover:bg-indigo-100 disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw
              className={`h-4 w-4 ${isRegenerating ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Regenerate</span>
          </button>

          <button
            type="button"
            onClick={handleBackClick}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Compose</span>
          </button>
        </div>
      </div>

      <DemoNotice compact isCloudSignedIn={isCloudSignedIn} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Main Editable Email Studio Canvas */}
        <section className="relative lg:col-span-8 rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
          {isRegenerating && (
            <div
              role="status"
              aria-live="assertive"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/90 p-6 text-center backdrop-blur-[2px]"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                Creating your professional email...
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Generating a fresh {draft.length.toLowerCase()} variation from your inputs.
              </p>
            </div>
          )}

          {/* Top Canvas Toolbar: Size Switcher & Live Metrics */}
          <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/70 px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold text-slate-600">Email Size</span>
              <div
                role="radiogroup"
                aria-label="Adjust email size"
                className="inline-flex items-center gap-1 rounded-xl bg-slate-200/70 p-0.5"
              >
                {EMAIL_LENGTHS.map((sizeOption) => {
                  const isSelected = draft.length === sizeOption;
                  return (
                    <button
                      key={sizeOption}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={isRegenerating}
                      onClick={() => handleRegenerateClick(sizeOption)}
                      className={`min-h-8 rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'bg-white text-indigo-800 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sizeOption}
                    </button>
                  );
                })}
              </div>
            </div>

            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {wordCount} words · ~{readSeconds}s read
            </span>
          </div>

          {/* Animated Draft Body Area (re-fades subtly on version bump) */}
          <motion.div
            key={draftVersion}
            initial={{ opacity: 0.45, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="p-6 sm:p-7"
          >
            {/* Subject Line */}
            <div>
              <label
                htmlFor="editor-subject"
                className="block text-xs font-semibold text-slate-500"
              >
                Email Subject
              </label>
              <input
                id="editor-subject"
                type="text"
                maxLength={FIELD_LIMITS.subjectMaxLength}
                value={draft.subject}
                onChange={(e) => onChangeSubject(e.target.value)}
                placeholder="Enter a clear, specific subject line..."
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-600 focus:outline-none"
              />
            </div>

            {/* Email Body */}
            <div className="mt-5">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="editor-body"
                  className="block text-xs font-semibold text-slate-500"
                >
                  Email Body
                </label>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {charCount} / {FIELD_LIMITS.bodyMaxLength} chars
                </span>
              </div>
              <textarea
                id="editor-body"
                rows={15}
                maxLength={FIELD_LIMITS.bodyMaxLength}
                value={draft.body}
                onChange={(e) => onChangeBody(e.target.value)}
                placeholder="Write or refine your email message here..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-[15px] leading-relaxed text-slate-800 placeholder:text-slate-400 transition-colors focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </motion.div>

          {/* Bottom Editor Actions (Strictly NO Send Email Button) */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-6 py-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void onSaveDraft()}
                disabled={isRegenerating || isSaving}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-800 disabled:opacity-60 whitespace-nowrap"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isSaving ? 'Saving...' : 'Save Draft'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyClick}
                disabled={isRegenerating}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-800 transition-colors hover:bg-indigo-100 disabled:opacity-60 whitespace-nowrap"
              >
                {copiedRecently ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-800">Copied Email</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleRegenerateClick()}
                disabled={isRegenerating}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRegenerating ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Regenerate Draft</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleClearClick}
              disabled={isRegenerating}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 disabled:opacity-60 whitespace-nowrap"
            >
              <Eraser className="h-4 w-4" aria-hidden="true" />
              <span>Clear Draft</span>
            </button>
          </div>
        </section>

        {/* Context & Interactive Review Checklist Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Draft Context</h3>

            <dl className="space-y-3 text-sm">
              <div className="border-t border-slate-100 pt-3">
                <dt className="text-xs font-medium text-slate-500">Recipient Role</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {draft.recipient_role}
                </dd>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <dt className="text-xs font-medium text-slate-500">Writing Tone</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{draft.tone}</dd>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <dt className="text-xs font-medium text-slate-500">Selected Size</dt>
                <dd className="mt-0.5 font-medium text-indigo-700">{draft.length}</dd>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <dt className="text-xs font-medium text-slate-500">Original Purpose</dt>
                <dd className="mt-0.5 text-slate-700 leading-relaxed">{draft.purpose}</dd>
              </div>
              {draft.key_points && (
                <div className="border-t border-slate-100 pt-3">
                  <dt className="text-xs font-medium text-slate-500">Key Points Provided</dt>
                  <dd className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                    {draft.key_points}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-indigo-700" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900">
                Before You Copy &amp; Send
              </h3>
            </div>
            <div className="mt-3 space-y-2.5">
              {CHECKLIST_ITEMS.map((label, index) => (
                <label
                  key={label}
                  className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600"
                >
                  <input
                    type="checkbox"
                    checked={checkedItems[index]}
                    onChange={() => toggleChecklist(index)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-700 focus:ring-indigo-600"
                  />
                  <span className={checkedItems[index] ? 'line-through text-slate-400' : ''}>
                    {label}
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
              Smart Email Writing Assistant never sends emails automatically. Copy this draft
              and send it from your own inbox.
            </p>
          </div>
        </aside>
      </div>

      {/* Confirmation Dialogs for Clear / Regenerate / Unsaved Back */}
      <ConfirmDialog
        open={pendingAction?.type === 'clear'}
        title="Clear this draft?"
        description="Clearing will remove the current subject and email body from the editor. Saved drafts in your library will not be deleted."
        confirmLabel="Clear Draft"
        destructive
        onConfirm={handleConfirmPendingAction}
        onCancel={() => setPendingAction(null)}
      />

      <ConfirmDialog
        open={pendingAction?.type === 'regenerate'}
        title="Generate a fresh draft and replace your edits?"
        description="You have manually edited this draft. Generating a new version will replace the current subject and body with freshly written text."
        confirmLabel="Generate Fresh Draft"
        onConfirm={handleConfirmPendingAction}
        onCancel={() => setPendingAction(null)}
      />

      <ConfirmDialog
        open={pendingAction?.type === 'back'}
        title="Leave without saving changes?"
        description="You have unsaved edits in this draft. Return to Compose anyway, or cancel to save your changes first."
        confirmLabel="Return to Compose"
        onConfirm={handleConfirmPendingAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
