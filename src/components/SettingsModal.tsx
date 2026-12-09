import { FormEvent, useEffect, useState } from 'react';
import { Download, Loader2, LogIn, LogOut, RotateCcw, Save, X } from 'lucide-react';
import {
  AuthSession,
  EMAIL_LENGTHS,
  EmailDraft,
  EmailLength,
  FIELD_LIMITS,
  StudentProfile,
} from '../types/email';

interface SettingsModalProps {
  open: boolean;
  profile: StudentProfile;
  session: AuthSession;
  drafts: EmailDraft[];
  isSavingProfile: boolean;
  onSaveProfile: (profile: StudentProfile) => Promise<void>;
  onResetDemoData: () => Promise<void>;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  profile,
  session,
  drafts,
  isSavingProfile,
  onSaveProfile,
  onResetDemoData,
  onGoogleSignIn,
  onSignOut,
  onClose,
}: SettingsModalProps) {
  const [name, setName] = useState(profile.name);
  const [roleLabel, setRoleLabel] = useState(profile.roleLabel);
  const [department, setDepartment] = useState(profile.department);
  const [signatureName, setSignatureName] = useState(profile.signatureName);
  const [defaultLength, setDefaultLength] = useState<EmailLength>(profile.defaultLength);

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setRoleLabel(profile.roleLabel);
      setDepartment(profile.department);
      setSignatureName(profile.signatureName);
      setDefaultLength(profile.defaultLength);
    }
  }, [open, profile]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSaveProfile({
      name: (name.trim() || 'Student User').slice(0, FIELD_LIMITS.nameMaxLength),
      roleLabel: (roleLabel.trim() || 'Student Account').slice(
        0,
        FIELD_LIMITS.roleLabelMaxLength
      ),
      department: department.trim().slice(0, FIELD_LIMITS.departmentMaxLength),
      signatureName: (signatureName.trim() || name.trim() || 'Student').slice(
        0,
        FIELD_LIMITS.signatureNameMaxLength
      ),
      defaultLength,
    });
    onClose();
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(drafts, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `smart-email-drafts-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="settings-modal-title" className="text-lg font-semibold text-slate-900">
              Account &amp; Drafting Preferences
            </h2>
            <p className="text-xs text-slate-500">
              {session.mode === 'firebase'
                ? `Signed in as ${session.email ?? session.displayName}`
                : 'Guest Demo Mode · Saved locally in this browser.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close settings"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 px-6 py-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-name"
                className="block text-sm font-medium text-slate-700"
              >
                Display Name
              </label>
              <input
                id="settings-name"
                type="text"
                maxLength={FIELD_LIMITS.nameMaxLength}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                placeholder="Alex Rivera"
              />
            </div>

            <div>
              <label
                htmlFor="settings-role"
                className="block text-sm font-medium text-slate-700"
              >
                Account Label
              </label>
              <input
                id="settings-role"
                type="text"
                maxLength={FIELD_LIMITS.roleLabelMaxLength}
                value={roleLabel}
                onChange={(e) => setRoleLabel(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                placeholder="Student Account"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-signature"
              className="block text-sm font-medium text-slate-700"
            >
              Default Email Signature
            </label>
            <input
              id="settings-signature"
              type="text"
              maxLength={FIELD_LIMITS.signatureNameMaxLength}
              value={signatureName}
              onChange={(e) => setSignatureName(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="Alex Rivera"
            />
            <p className="mt-1 text-xs text-slate-500">
              Automatically appended at the bottom of newly generated email drafts.
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-department"
              className="block text-sm font-medium text-slate-700"
            >
              Department or Club Affiliation
            </label>
            <input
              id="settings-department"
              type="text"
              maxLength={FIELD_LIMITS.departmentMaxLength}
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="B.S. Computer Science · Campus Tech Club"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700">
              Default Email Size
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1">
              {EMAIL_LENGTHS.map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => setDefaultLength(len)}
                  className={`min-h-9 rounded-lg text-sm font-medium transition-colors ${
                    defaultLength === len
                      ? 'bg-white text-indigo-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {len}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="text-xs font-medium text-slate-500">Workspace &amp; Account Tools</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export Drafts (JSON)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void onResetDemoData();
                  onClose();
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {session.mode === 'firebase' ? 'Add Sample Drafts' : 'Restore Sample Drafts'}
                </span>
              </button>

              {session.mode === 'firebase' ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSignOut();
                  }}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoogleSignIn();
                  }}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100 whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign In with Google</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSavingProfile}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-800 disabled:opacity-60 whitespace-nowrap"
            >
              {isSavingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isSavingProfile ? 'Saving...' : 'Save Preferences'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
