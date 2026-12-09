import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Loader2,
  PenSquare,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { DemoNotice } from '../components/DemoNotice';
import {
  ComposeFormInput,
  EMAIL_LENGTHS,
  EmailLength,
  FIELD_LIMITS,
  RECIPIENT_ROLES,
  RecipientRole,
  WRITING_TONES,
  WritingTone,
} from '../types/email';

interface ComposePageProps {
  initialValues: ComposeFormInput;
  isGenerating: boolean;
  isCloudSignedIn: boolean;
  onGenerate: (values: ComposeFormInput) => Promise<void>;
  onResetForm: () => void;
}

interface FormErrors {
  recipient_role?: string;
  purpose?: string;
  tone?: string;
}

const TONE_DESCRIPTIONS: Record<WritingTone, string> = {
  Formal: 'Traditional & academic',
  Polite: 'Courteous & respectful',
  Friendly: 'Warm & approachable',
  Professional: 'Clear & business-ready',
  Persuasive: 'Engaging & action-focused',
};

const LENGTH_DETAILS: Record<
  EmailLength,
  { subtitle: string; targetWords: string; paragraphs: string; barWidths: string[] }
> = {
  Moderate: {
    subtitle: 'Concise & direct',
    targetWords: '~65–95 words',
    paragraphs: '2–3 short paragraphs',
    barWidths: ['w-3/4', 'w-1/2'],
  },
  Medium: {
    subtitle: 'Balanced & clear',
    targetWords: '~120–175 words',
    paragraphs: '4 balanced paragraphs',
    barWidths: ['w-full', 'w-5/6', 'w-2/3'],
  },
  Large: {
    subtitle: 'Detailed & thorough',
    targetWords: '~210–300 words',
    paragraphs: '5–6 structured paragraphs',
    barWidths: ['w-full', 'w-11/12', 'w-full', 'w-3/4'],
  },
};

const ROLE_GUIDANCE: Record<RecipientRole, string> = {
  Professor:
    'Include your course code and section number in the subject line or opening so your professor immediately knows which class you attend.',
  'Faculty Member':
    'Address faculty by their proper academic title (Dr. or Prof.) and propose two concrete times if requesting a meeting.',
  'Head of Department':
    'Keep requests formal, concise, and backed by dates, advisor approval, or relevant department details.',
  'College Administrator':
    'Include student ID, club registration name, and target dates so office staff can process approvals faster.',
  'Club Coordinator':
    'Lead with key logistics—dates, locations, and who is responsible for each item—so teammates can confirm quickly.',
  Student:
    'Keep the message friendly, scannable, and clear about what action or reply you need.',
  'External Organization':
    'Briefly introduce your campus organization, mention expected student attendance, and offer a short introductory call.',
  Other:
    'State your main goal in the first two sentences and close with a courteous thank-you and clear next step.',
};

export function ComposePage({
  initialValues,
  isGenerating,
  isCloudSignedIn,
  onGenerate,
  onResetForm,
}: ComposePageProps) {
  const [recipientRole, setRecipientRole] = useState<RecipientRole | ''>(
    initialValues.recipient_role
  );
  const [purpose, setPurpose] = useState<string>(initialValues.purpose);
  const [tone, setTone] = useState<WritingTone | ''>(initialValues.tone);
  const [keyPoints, setKeyPoints] = useState<string>(initialValues.key_points);
  const [length, setLength] = useState<EmailLength>(initialValues.length);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!recipientRole.trim()) {
      nextErrors.recipient_role = 'Please select the recipient role.';
    }
    if (!purpose.trim()) {
      nextErrors.purpose =
        'Please enter the purpose of your email before generating a draft.';
    }
    if (!tone.trim()) {
      nextErrors.tone = 'Please choose a writing tone for your email.';
    }
    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isGenerating) return;

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    await onGenerate({
      recipient_role: recipientRole,
      purpose: purpose.trim().slice(0, FIELD_LIMITS.purposeMaxLength),
      tone,
      key_points: keyPoints.trim().slice(0, FIELD_LIMITS.keyPointsMaxLength),
      length,
    });
  };

  const handleClear = () => {
    if (isGenerating) return;
    setRecipientRole('');
    setPurpose('');
    setTone('');
    setKeyPoints('');
    setLength('Medium');
    setErrors({});
    onResetForm();
  };

  const handleFillSample = () => {
    if (isGenerating) return;
    setRecipientRole('Professor');
    setPurpose('Request an assignment extension');
    setTone('Polite');
    setKeyPoints('Need two extra days to complete the assignment.');
    setLength('Medium');
    setErrors({});
  };

  const selectedSizeMeta = LENGTH_DETAILS[length];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Create a Professional Email
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            Tell us what you want to communicate. We&apos;ll help you write it professionally.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFillSample}
          disabled={isGenerating}
          className="inline-flex min-h-9 items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-50 disabled:opacity-50 whitespace-nowrap sm:self-auto"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Load Sample Input</span>
        </button>
      </div>

      <DemoNotice compact isCloudSignedIn={isCloudSignedIn} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Main Form Surface */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="relative lg:col-span-8 rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs"
        >
          {isGenerating && (
            <div
              role="status"
              aria-live="assertive"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl bg-white/92 p-6 text-center backdrop-blur-[2px]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              </div>
              <p className="mt-4 text-base font-semibold text-slate-900">
                Creating your professional email...
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Crafting a {length.toLowerCase()} draft tailored to your inputs.
              </p>
            </div>
          )}

          <div className="space-y-6">
            {/* 1. Recipient Role */}
            <div>
              <label
                htmlFor="compose-recipient-role"
                className="flex items-baseline justify-between text-sm font-semibold text-slate-900"
              >
                <span>
                  Recipient Role <span className="text-red-600">*</span>
                </span>
                <span className="text-xs font-normal text-slate-500">Required</span>
              </label>
              <select
                id="compose-recipient-role"
                name="recipient_role"
                value={recipientRole}
                onChange={(e) => {
                  setRecipientRole(e.target.value as RecipientRole | '');
                  if (errors.recipient_role) {
                    setErrors((prev) => ({ ...prev, recipient_role: undefined }));
                  }
                }}
                aria-required="true"
                aria-invalid={Boolean(errors.recipient_role)}
                aria-describedby={errors.recipient_role ? 'error-recipient-role' : undefined}
                disabled={isGenerating}
                className={`mt-2 h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-slate-900 transition-colors focus:outline-none ${
                  errors.recipient_role
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-indigo-600'
                }`}
              >
                <option value="">Select who will receive this email...</option>
                {RECIPIENT_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              {errors.recipient_role && (
                <p
                  id="error-recipient-role"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.recipient_role}</span>
                </p>
              )}
            </div>

            {/* 2. Email Purpose */}
            <div>
              <label
                htmlFor="compose-purpose"
                className="flex items-baseline justify-between text-sm font-semibold text-slate-900"
              >
                <span>
                  Email Purpose <span className="text-red-600">*</span>
                </span>
                <span className="font-mono text-xs font-normal text-slate-400 tabular-nums">
                  {purpose.length}/{FIELD_LIMITS.purposeMaxLength}
                </span>
              </label>
              <textarea
                id="compose-purpose"
                name="purpose"
                rows={2}
                maxLength={FIELD_LIMITS.purposeMaxLength}
                value={purpose}
                onChange={(e) => {
                  setPurpose(e.target.value);
                  if (errors.purpose && e.target.value.trim()) {
                    setErrors((prev) => ({ ...prev, purpose: undefined }));
                  }
                }}
                placeholder="Example: Request an extension for assignment submission"
                aria-required="true"
                aria-invalid={Boolean(errors.purpose)}
                aria-describedby={errors.purpose ? 'error-purpose' : 'hint-purpose'}
                disabled={isGenerating}
                className={`mt-2 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none ${
                  errors.purpose
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-indigo-600'
                }`}
              />
              {errors.purpose ? (
                <p
                  id="error-purpose"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.purpose}</span>
                </p>
              ) : (
                <p id="hint-purpose" className="mt-1.5 text-xs text-slate-500">
                  Be specific about your main goal so the subject line and opening paragraph fit
                  your situation.
                </p>
              )}
            </div>

            {/* 3. Writing Tone */}
            <fieldset
              aria-invalid={Boolean(errors.tone)}
              aria-describedby={errors.tone ? 'error-tone' : undefined}
            >
              <legend className="flex w-full items-baseline justify-between text-sm font-semibold text-slate-900">
                <span>
                  Writing Tone <span className="text-red-600">*</span>
                </span>
                <span className="text-xs font-normal text-slate-500">Required</span>
              </legend>
              <div
                role="radiogroup"
                aria-label="Writing Tone"
                className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-5"
              >
                {WRITING_TONES.map((option) => {
                  const selected = tone === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={isGenerating}
                      onClick={() => {
                        setTone(option);
                        if (errors.tone) {
                          setErrors((prev) => ({ ...prev, tone: undefined }));
                        }
                      }}
                      className={`flex flex-col items-start rounded-xl border px-3.5 py-3 text-left transition-all ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/90 text-indigo-950 shadow-xs'
                          : errors.tone
                            ? 'border-red-200 bg-white text-slate-700 hover:border-slate-300'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-sm font-semibold">{option}</span>
                      <span
                        className={`mt-0.5 text-xs ${
                          selected ? 'text-indigo-700' : 'text-slate-500'
                        }`}
                      >
                        {TONE_DESCRIPTIONS[option]}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.tone && (
                <p
                  id="error-tone"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.tone}</span>
                </p>
              )}
            </fieldset>

            {/* 4. Key Points (Optional) */}
            <div>
              <label
                htmlFor="compose-key-points"
                className="flex items-baseline justify-between text-sm font-semibold text-slate-900"
              >
                <span>Key Points</span>
                <span className="text-xs font-normal text-slate-500">Optional</span>
              </label>
              <textarea
                id="compose-key-points"
                name="key_points"
                rows={4}
                maxLength={FIELD_LIMITS.keyPointsMaxLength}
                value={keyPoints}
                onChange={(e) => setKeyPoints(e.target.value)}
                placeholder="Enter important information you want to include..."
                disabled={isGenerating}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-600 focus:outline-none"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Add each date, course code, or talking point on its own line for clean
                formatting.
              </p>
            </div>

            {/* 5. Email Size with Visual Length Indicator */}
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-slate-900">
                  Email Size (Moderate / Medium / Large)
                </span>
                <span className="text-xs text-slate-500">Controls length &amp; depth</span>
              </div>
              <div
                role="radiogroup"
                aria-label="Preferred email size"
                className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                {EMAIL_LENGTHS.map((option) => {
                  const selected = length === option;
                  const meta = LENGTH_DETAILS[option];
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={isGenerating}
                      onClick={() => setLength(option)}
                      className={`flex flex-col items-start justify-between rounded-xl border p-3.5 text-left transition-all ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/90 text-indigo-950 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-full">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold">{option}</span>
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                            {meta.targetWords}
                          </span>
                        </div>
                        <span
                          className={`mt-0.5 block text-xs ${
                            selected ? 'text-indigo-700' : 'text-slate-500'
                          }`}
                        >
                          {meta.subtitle}
                        </span>
                      </div>

                      {/* Visual Length Bars */}
                      <div className="mt-3 w-full space-y-1.5" aria-hidden="true">
                        {meta.barWidths.map((widthClass, idx) => (
                          <div
                            key={idx}
                            className={`h-1 rounded-full ${widthClass} ${
                              selected ? 'bg-indigo-600/70' : 'bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleClear}
              disabled={isGenerating}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Clear Form</span>
            </button>

            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-indigo-800 active:scale-[0.99] disabled:opacity-60 whitespace-nowrap"
            >
              <PenSquare className="h-4 w-4" aria-hidden="true" />
              <span>Generate Email Draft</span>
            </button>
          </div>
        </form>

        {/* Right Column: Live Draft Blueprint & Role-Specific Guidance */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Draft Blueprint</h3>
            <p className="text-xs leading-relaxed text-slate-500">
              Preview how your choices shape the generated email before you click Generate.
            </p>

            <dl className="space-y-3 text-xs border-t border-slate-100 pt-3.5">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Recipient</dt>
                <dd className="font-semibold text-slate-900">
                  {recipientRole || 'Not selected yet'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Tone</dt>
                <dd className="font-semibold text-slate-900">
                  {tone || 'Not selected yet'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Email Size</dt>
                <dd className="font-semibold text-indigo-700">{length}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Estimated Length</dt>
                <dd className="font-mono text-slate-700 tabular-nums">
                  {selectedSizeMeta.targetWords}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Structure</dt>
                <dd className="text-slate-700">{selectedSizeMeta.paragraphs}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-indigo-700" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900">
                {recipientRole ? `Tips for emailing a ${recipientRole}` : 'Quick Writing Tip'}
              </h3>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
              {recipientRole
                ? ROLE_GUIDANCE[recipientRole]
                : 'Select a recipient role on the left to see tailored academic and campus etiquette tips.'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
