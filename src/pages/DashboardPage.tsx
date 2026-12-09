import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarCheck2,
  CalendarClock,
  Clock,
  Copy,
  FileText,
  GraduationCap,
  Megaphone,
  PenSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DemoNotice } from '../components/DemoNotice';
import { WRITING_TIPS } from '../data/sampleDrafts';
import { ComposeFormInput, EmailDraft, PageId } from '../types/email';
import {
  formatDisplayDate,
  formatRelativeTime,
  getBodyPreview,
  isSameLocalDay,
  isWithinDays,
} from '../utils/formatters';

interface DashboardPageProps {
  drafts: EmailDraft[];
  isCloudSignedIn: boolean;
  onNavigate: (page: PageId) => void;
  onOpenDraft: (draft: EmailDraft) => void;
  onCopyDraft: (draft: EmailDraft) => void;
  onLoadSampleDrafts: () => Promise<void>;
  onSelectQuickTemplate: (template: ComposeFormInput) => void;
}

const QUICK_TEMPLATES: {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof GraduationCap;
  values: ComposeFormInput;
}[] = [
  {
    id: 'tpl-extension',
    title: 'Assignment Extension',
    subtitle: 'Professor · Polite · Medium',
    icon: GraduationCap,
    values: {
      recipient_role: 'Professor',
      purpose: 'Request an extension for assignment submission',
      tone: 'Polite',
      key_points: 'Need two extra days to complete the analysis and review citations.',
      length: 'Medium',
    },
  },
  {
    id: 'tpl-office-hours',
    title: 'Office Hours Meeting',
    subtitle: 'Faculty Member · Professional · Moderate',
    icon: CalendarClock,
    values: {
      recipient_role: 'Faculty Member',
      purpose: 'Schedule a brief 15-minute meeting to discuss course project feedback',
      tone: 'Professional',
      key_points: 'Available Tuesday after 2:00 PM or Thursday morning between 10:00 and 11:30 AM.',
      length: 'Moderate',
    },
  },
  {
    id: 'tpl-speaker',
    title: 'Club Guest Speaker Invite',
    subtitle: 'External Organization · Persuasive · Large',
    icon: Megaphone,
    values: {
      recipient_role: 'External Organization',
      purpose: 'Invite a guest speaker to our upcoming student club workshop',
      tone: 'Persuasive',
      key_points:
        'Expected audience of 90+ undergraduate students\nFlexible 45-minute talk plus Q&A\nHappy to share event brief and coordinate logistics',
      length: 'Large',
    },
  },
  {
    id: 'tpl-venue',
    title: 'Event Venue Approval',
    subtitle: 'Head of Department · Formal · Medium',
    icon: Building2,
    values: {
      recipient_role: 'Head of Department',
      purpose: 'Request permission to reserve the seminar hall for our campus workshop',
      tone: 'Formal',
      key_points:
        'Proposed date: Friday from 3:00 PM to 6:00 PM\nFaculty advisor has reviewed the attendance plan',
      length: 'Medium',
    },
  },
];

export function DashboardPage({
  drafts,
  isCloudSignedIn,
  onNavigate,
  onOpenDraft,
  onCopyDraft,
  onLoadSampleDrafts,
  onSelectQuickTemplate,
}: DashboardPageProps) {
  const totalDrafts = drafts.length;
  const createdTodayCount = drafts.filter((d) => isSameLocalDay(d.created_at)).length;
  const recentlyUpdatedCount = drafts.filter((d) => isWithinDays(d.updated_at, 7)).length;
  const latestDraft = drafts[0] ?? null;
  const recentDrafts = drafts.slice(0, 4);
  const featuredTips = WRITING_TIPS.slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome Header */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome to Smart Email Assistant
            </h2>
            <p className="mt-1.5 text-base text-slate-600">
              Write better emails. Communicate with confidence.
            </p>
          </div>
          <p className="text-xs text-slate-500">
            Manual send only — you review and copy every message yourself.
          </p>
        </div>

        <DemoNotice compact isCloudSignedIn={isCloudSignedIn} />
      </section>

      {/* Primary Hero Call-To-Action Card */}
      <section className="bg-hero-mesh relative overflow-hidden rounded-2xl border border-indigo-900/20 p-6 text-white shadow-sm sm:p-8">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h3 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Ready to write your next email?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-indigo-100/90 sm:text-base">
              Choose who you are writing to, select Moderate, Medium, or Large length, and
              generate editable drafts you can regenerate anytime before pasting into your
              email client.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('compose')}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-indigo-900 shadow-xs transition-all hover:bg-indigo-50 active:scale-[0.99] whitespace-nowrap"
            >
              <PenSquare className="h-4 w-4" aria-hidden="true" />
              <span>Start Writing</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tips')}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/18 whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Writing Guide</span>
            </button>
          </div>
        </div>
      </section>

      {/* Statistics Row */}
      <section aria-label="Draft statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-indigo-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">Total Drafts</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {totalDrafts}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isCloudSignedIn
              ? 'Synced privately to your Google account'
              : 'Saved locally in this browser workspace'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-indigo-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">Drafts Created Today</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-700">
              <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {createdTodayCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {createdTodayCount === 1
              ? '1 new draft started today'
              : `${createdTodayCount} new drafts started today`}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-indigo-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">Recently Updated</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {recentlyUpdatedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {latestDraft
              ? `Last edit ${formatRelativeTime(latestDraft.updated_at)}`
              : 'No edits recorded yet'}
          </p>
        </div>
      </section>

      {/* Quick-Start Campus Scenarios */}
      <section aria-label="Quick start campus templates" className="space-y-3.5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Quick-Start Campus Scenarios
            </h3>
            <p className="text-xs text-slate-500">
              Launch Compose pre-filled for the most common student and club coordinator
              emails.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_TEMPLATES.map((tpl) => {
            const Icon = tpl.icon;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSelectQuickTemplate(tpl.values)}
                className="group flex flex-col items-start justify-between rounded-2xl border border-slate-200/90 bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-sm"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 transition-colors group-hover:bg-indigo-700 group-hover:text-white">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <div className="mt-3.5">
                  <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-800">
                    {tpl.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{tpl.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Drafts + Quick Writing Tips Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Recent Drafts */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Recent Drafts</h3>
              <p className="text-xs text-slate-500">
                Pick up where you left off or copy a ready draft.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('saved')}
              className="inline-flex items-center gap-1 text-sm font-medium text-indigo-700 transition-colors hover:text-indigo-900 whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {recentDrafts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <FileText className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
              <h4 className="mt-3 text-base font-semibold text-slate-900">
                No saved drafts yet
              </h4>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">
                Create your first draft for a professor, advisor, or student club partner—or
                load example templates to explore right away.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('compose')}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-800 whitespace-nowrap"
                >
                  <PenSquare className="h-4 w-4" aria-hidden="true" />
                  <span>Compose First Draft</span>
                </button>
                <button
                  type="button"
                  onClick={() => void onLoadSampleDrafts()}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                >
                  <Sparkles className="h-4 w-4 text-indigo-700" aria-hidden="true" />
                  <span>Load Sample Drafts</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
              {recentDrafts.map((draft) => (
                <article
                  key={draft.id}
                  className="p-5 transition-colors hover:bg-slate-50/70"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onOpenDraft(draft)}
                        className="text-left text-base font-semibold text-slate-900 transition-colors hover:text-indigo-700"
                      >
                        {draft.subject || 'Untitled Draft'}
                      </button>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span className="font-medium text-indigo-700">
                          {draft.recipient_role}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{draft.tone}</span>
                        <span aria-hidden="true">·</span>
                        <span>{draft.length}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatDisplayDate(draft.updated_at)}
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {getBodyPreview(draft.body, 120)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onCopyDraft(draft)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap"
                        aria-label={`Copy draft ${draft.subject}`}
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenDraft(draft)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100 whitespace-nowrap"
                      >
                        <span>Edit</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Quick Writing Tips */}
        <section className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Quick Writing Tips</h3>
              <p className="text-xs text-slate-500">
                Essential etiquette for professors and campus partners.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tips')}
              className="inline-flex items-center gap-1 text-sm font-medium text-indigo-700 transition-colors hover:text-indigo-900 whitespace-nowrap"
            >
              <span>All tips</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200/90 bg-white">
            {featuredTips.map((tip, index) => (
              <div key={tip.id} className="p-5">
                <p className="text-xs font-mono font-medium text-indigo-700 tabular-nums">
                  0{index + 1}.
                </p>
                <h4 className="mt-1 text-sm font-semibold text-slate-900">{tip.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {tip.explanation}
                </p>
              </div>
            ))}
            <div className="p-4">
              <button
                type="button"
                onClick={() => onNavigate('tips')}
                className="flex w-full min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
              >
                <BookOpen className="h-4 w-4 text-indigo-700" aria-hidden="true" />
                <span>Open Full Email Writing Guide</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* How It Works Section */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">How It Works</h3>
            <p className="mt-1 text-sm text-slate-600">
              Three simple steps designed to keep you in full control of every message.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <ShieldCheck className="h-4 w-4 text-indigo-700" aria-hidden="true" />
            <span>Manual send only · Zero automatic emails</span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 md:grid-cols-3">
          <div>
            <p className="font-mono text-sm font-semibold text-indigo-700 tabular-nums">
              01. Describe Your Context
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Select the recipient role, explain your email purpose, choose a tone and email
              size (Moderate, Medium, or Large), and add key details.
            </p>
          </div>
          <div>
            <p className="font-mono text-sm font-semibold text-indigo-700 tabular-nums">
              02. Review &amp; Regenerate
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Edit the subject and body in the Draft Editor, switch sizes, or click Regenerate
              anytime to get a fresh phrasing variation.
            </p>
          </div>
          <div>
            <p className="font-mono text-sm font-semibold text-indigo-700 tabular-nums">
              03. Save or Copy to Send
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Save your draft to your account or copy it with one click into your college
              email client whenever you are ready to send.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
