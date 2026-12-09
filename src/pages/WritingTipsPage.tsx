import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCheck,
  GraduationCap,
  Minimize2,
  PenSquare,
  SendHorizontal,
  ShieldCheck,
  Tag,
  UserCheck,
} from 'lucide-react';
import { EMAIL_STRUCTURE_PARTS, WRITING_TIPS, WritingTipItem } from '../data/sampleDrafts';
import { PageId } from '../types/email';

interface WritingTipsPageProps {
  onNavigate: (page: PageId) => void;
}

const ICON_MAP: Record<WritingTipItem['iconName'], typeof Tag> = {
  Tag,
  UserCheck,
  Minimize2,
  ShieldCheck,
  CheckCheck,
  SendHorizontal,
  GraduationCap,
  AlertTriangle,
};

export function WritingTipsPage({ onNavigate }: WritingTipsPageProps) {
  const [selectedPartKey, setSelectedPartKey] = useState(EMAIL_STRUCTURE_PARTS[0].key);

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Master Professional Email Writing
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            Simple tips to help you communicate clearly and professionally.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('compose')}
          className="inline-flex min-h-10 items-center gap-2 self-start rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-800 whitespace-nowrap sm:self-auto"
        >
          <PenSquare className="h-4 w-4" aria-hidden="true" />
          <span>Practice in Compose</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* 8 Educational Writing Tip Cards */}
      <section aria-label="Essential email writing tips">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {WRITING_TIPS.map((tip, index) => {
            const Icon = ICON_MAP[tip.iconName];
            return (
              <article
                key={tip.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {tip.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {tip.explanation}
                  </p>
                </div>

                <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
                  <div>
                    <span className="font-semibold text-emerald-700">Recommended: </span>
                    <span className="text-slate-700">{tip.exampleGood}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-500">Avoid: </span>
                    <span className="text-slate-500">{tip.exampleAvoid}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Dedicated Section: Professional Email Structure */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="max-w-2xl">
          <h3 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Professional Email Structure
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Every strong academic or campus club email follows six straightforward parts.
            Select any step below to see how it appears inside a real student email.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Interactive 6-Step Selector */}
          <div className="lg:col-span-6 space-y-2">
            {EMAIL_STRUCTURE_PARTS.map((part) => {
              const isSelected = part.key === selectedPartKey;
              return (
                <button
                  key={part.key}
                  type="button"
                  onClick={() => setSelectedPartKey(part.key)}
                  className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${
                      isSelected ? 'text-indigo-700' : 'text-slate-400'
                    }`}
                  >
                    {part.step}.
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        isSelected ? 'text-indigo-950' : 'text-slate-900'
                      }`}
                    >
                      {part.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {part.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Annotated Sample Email Preview */}
          <div className="lg:col-span-6">
            <div className="h-full rounded-2xl border border-slate-200 bg-slate-50/80 p-5 sm:p-6">
              <p className="text-xs font-semibold text-slate-500">
                Annotated Example Email
              </p>

              <div className="mt-4 space-y-3 text-sm leading-relaxed">
                {EMAIL_STRUCTURE_PARTS.map((part) => {
                  const isActive = part.key === selectedPartKey;
                  return (
                    <div
                      key={part.key}
                      onClick={() => setSelectedPartKey(part.key)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedPartKey(part.key);
                        }
                      }}
                      className={`cursor-pointer rounded-xl px-3.5 py-2.5 transition-colors ${
                        isActive
                          ? 'bg-indigo-700 text-white'
                          : 'bg-white text-slate-700 hover:bg-indigo-50/60'
                      }`}
                    >
                      <p
                        className={`font-mono text-[11px] font-medium ${
                          isActive ? 'text-indigo-200' : 'text-slate-400'
                        }`}
                      >
                        {part.step}. {part.title}
                      </p>
                      <p className="mt-1 whitespace-pre-line">{part.sampleText}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
