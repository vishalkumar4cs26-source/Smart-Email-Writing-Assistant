import {
  Database,
  Layers,
  PenSquare,
  Server,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DemoNotice } from '../components/DemoNotice';
import { PLANNED_BACKEND_ENDPOINTS } from '../services/apiClient';
import { PageId } from '../types/email';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Intro */}
      <section className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              About Smart Email Writing Assistant
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Built to help college students and campus club coordinators draft clear,
              respectful, well-structured emails while staying completely in control of what
              they send.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('compose')}
            className="inline-flex min-h-10 items-center gap-2 self-start rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-800 whitespace-nowrap sm:self-auto"
          >
            <PenSquare className="h-4 w-4" aria-hidden="true" />
            <span>Try Compose Email</span>
          </button>
        </div>

        <DemoNotice />
      </section>

      {/* Core Principles */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Users className="h-5 w-5 text-indigo-700" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            Designed for Campus Life
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Tailored for students messaging professors, faculty advisors, and department heads,
            as well as club coordinators reaching out to campus administration or external
            sponsors.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <ShieldCheck className="h-5 w-5 text-indigo-700" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            You Always Control Sending
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            This application deliberately excludes automatic email delivery or mailbox access.
            You review, edit, save, and copy drafts into your own email client whenever you are
            ready.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Database className="h-5 w-5 text-violet-700" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            Transparent Local Prototype
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            During this frontend demonstration, drafts are stored locally in browser{' '}
            <code className="font-mono text-xs text-slate-800">localStorage</code>. Browser
            storage is for local preview only and does not provide secure multi-user accounts.
          </p>
        </div>
      </section>

      {/* Backend Integration Readiness */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <Server className="mt-1 h-5 w-5 shrink-0 text-indigo-700" aria-hidden="true" />
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Backend Integration Blueprint
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              All mock generation and storage logic is isolated inside dedicated service
              modules so a Node.js + Express backend and SQLite database can be connected
              without rewriting UI components. None of the endpoints below are live in this
              frontend-only prototype yet.
            </p>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Planned Endpoint</th>
                <th className="px-4 py-3">Responsibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {PLANNED_BACKEND_ENDPOINTS.map((endpoint) => (
                <tr key={`${endpoint.method}-${endpoint.path}`} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-700 whitespace-nowrap">
                    {endpoint.method}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-900 whitespace-nowrap">
                    {endpoint.path}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{endpoint.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex items-start gap-3 border-t border-slate-200 pt-5">
          <Layers className="mt-0.5 h-4.5 w-4.5 shrink-0 text-slate-500" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-slate-600">
            Draft objects already conform to the planned SQLite columns (
            <code className="font-mono text-slate-800">
              id, owner_id, recipient_role, purpose, tone, key_points, subject, body,
              updated_at
            </code>
            ), making future migration to Express + SQLite straightforward.
          </p>
        </div>
      </section>
    </div>
  );
}
