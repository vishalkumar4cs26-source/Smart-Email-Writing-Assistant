import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Loader2,
  Mail,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { EMAIL_LENGTHS, EmailLength } from '../types/email';

interface AuthScreenProps {
  isSigningIn: boolean;
  authError: string | null;
  onGoogleSignIn: () => Promise<void>;
  onContinueAsGuest: () => void;
}

const PREVIEW_SAMPLES: Record<
  EmailLength,
  { words: string; subject: string; body: string }
> = {
  Moderate: {
    words: '54 words',
    subject: 'Request for Extension of Assignment Submission',
    body: `Dear Professor,

I hope you are doing well. I am writing to kindly request a brief extension for the upcoming assignment deadline. Specifically, I need two extra days to finalize my analysis.

Thank you for your understanding and consideration.

Best regards,
Alex Rivera`,
  },
  Medium: {
    words: '98 words',
    subject: 'Request for Extension of Assignment Submission',
    body: `Dear Professor,

I hope your week has been going smoothly so far.

I am writing to kindly request an extension for the upcoming assignment submission deadline. I want to make sure I stay aligned with all course expectations and submit my best work.

To provide a bit more context, I need two extra days to finalize my data analysis and carefully proofread the final report.

Thank you for your understanding and consideration.

Best regards,
Alex Rivera`,
  },
  Large: {
    words: '162 words',
    subject: 'Polite Request for Brief Assignment Deadline Extension',
    body: `Dear Professor,

I hope this message finds you having a pleasant week. My name is Alex Rivera (B.S. Computer Science).

I am reaching out to respectfully request a two-day extension for the upcoming assignment deadline. Keeping communication clear and proactive for your class is very important to me, and I want to ensure my submission reflects thorough effort.

Here are a few helpful details for your reference:
- Additional time needed: Two extra days to complete the data analysis and final review.
- Proposed submission date: Thursday by 5:00 PM.

I remain fully committed to keeping up with all coursework and would be glad to stop by your office hours if helpful.

Thank you so much for your time and flexibility.

Best regards,
Alex Rivera
B.S. Computer Science`,
  },
};

export function AuthScreen({
  isSigningIn,
  authError,
  onGoogleSignIn,
  onContinueAsGuest,
}: AuthScreenProps) {
  const [previewSize, setPreviewSize] = useState<EmailLength>('Medium');
  const activeSample = PREVIEW_SAMPLES[previewSize];

  return (
    <div className="relative min-h-screen bg-slate-50 bg-subtle-grid flex flex-col justify-center px-4 py-10 sm:px-6 lg:px-8 overflow-x-clip">
      <div className="mx-auto w-full max-w-6xl grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
        {/* Left Column: Editorial Product Value & Interactive Size Preview */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-700 text-white shadow-sm">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              Smart Email Writing Assistant
            </span>
          </div>

          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Craft clear, respectful emails for every campus moment.
            </h1>
            <p className="mt-3.5 text-base leading-relaxed text-slate-600 max-w-xl">
              Designed for college students emailing professors and campus club coordinators
              reaching out to faculty, administration, and external partners—with zero
              automatic sending.
            </p>
          </div>

          {/* Interactive Live Preview Card */}
          <div className="rounded-2xl border border-slate-200/90 bg-white shadow-sm overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
              <div className="text-xs text-slate-500">
                <span className="font-semibold text-slate-800">Live Size Preview</span>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span>Professor</span>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span>Polite tone</span>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono tabular-nums text-indigo-700">
                  {activeSample.words}
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label="Preview email size"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-0.5"
              >
                {EMAIL_LENGTHS.map((size) => (
                  <button
                    key={size}
                    type="button"
                    role="radio"
                    aria-checked={previewSize === size}
                    onClick={() => setPreviewSize(size)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      previewSize === size
                        ? 'bg-white text-indigo-800 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5">
              <p className="text-xs font-semibold text-slate-500">
                Subject:{' '}
                <span className="text-slate-900">{activeSample.subject}</span>
              </p>
              <p className="mt-3 max-h-44 overflow-y-auto whitespace-pre-line text-xs leading-relaxed text-slate-600 pr-1">
                {activeSample.body}
              </p>
            </div>
          </div>

          {/* 3 Clean Key Highlights */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <SlidersHorizontal
                className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-slate-900">Fresh Variations</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Regenerate new phrasing anytime in 1 click.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Cloud
                className="mt-0.5 h-4 w-4 shrink-0 text-violet-700"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-slate-900">Private Cloud Sync</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Keep drafts synced across devices with Google.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-slate-900">You Control Sending</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Copy and send from your own email client.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Elevated Sign-In Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-md shadow-slate-900/5">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Sign in to your workspace
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Continue with Google to save your drafts securely to the cloud, or explore
              immediately in Guest Demo Mode.
            </p>

            {authError && (
              <div
                role="alert"
                className="mt-5 space-y-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-800"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
                <button
                  type="button"
                  onClick={onContinueAsGuest}
                  className="font-semibold text-red-900 underline underline-offset-2 hover:text-red-700"
                >
                  Open workspace in Guest Demo Mode instead
                </button>
              </div>
            )}

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => void onGoogleSignIn()}
                disabled={isSigningIn}
                className="flex w-full min-h-12 items-center justify-center gap-3 rounded-xl bg-indigo-700 px-4 py-3 text-sm font-semibold text-white shadow-xs transition-all hover:bg-indigo-800 active:scale-[0.99] disabled:opacity-60"
              >
                {isSigningIn ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
                    <span>Signing in with Google...</span>
                  </>
                ) : (
                  <>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white">
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                        />
                      </svg>
                    </span>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-2.5 text-slate-400">or try without an account</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onContinueAsGuest}
                disabled={isSigningIn}
                className="flex w-full min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
              >
                Continue in Guest Demo Mode
              </button>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-500">
              <div className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-700"
                  aria-hidden="true"
                />
                <span>
                  Google Sign-In syncs your drafts and signature privately across devices.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <span>
                  Guest Demo Mode stores drafts locally in this browser with sample templates.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
