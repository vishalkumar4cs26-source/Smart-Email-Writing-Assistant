import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Clock,
  Copy,
  FileText,
  Filter,
  FolderOpen,
  PenSquare,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  EmailDraft,
  PageId,
  RECIPIENT_ROLES,
  RecipientRole,
} from '../types/email';
import {
  formatDisplayDate,
  formatRelativeTime,
  getBodyPreview,
  isWithinDays,
} from '../utils/formatters';

interface SavedDraftsPageProps {
  drafts: EmailDraft[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenDraft: (draft: EmailDraft) => void;
  onCopyDraft: (draft: EmailDraft) => void;
  onDeleteDraft: (id: string) => void;
  onNavigate: (page: PageId) => void;
}

type SortOption = 'updated_desc' | 'updated_asc' | 'subject_asc';

export function SavedDraftsPage({
  drafts,
  searchQuery,
  onSearchChange,
  onOpenDraft,
  onCopyDraft,
  onDeleteDraft,
  onNavigate,
}: SavedDraftsPageProps) {
  const [roleFilter, setRoleFilter] = useState<RecipientRole | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('updated_desc');
  const [draftPendingDelete, setDraftPendingDelete] = useState<EmailDraft | null>(null);

  const recentlyUpdatedCount = useMemo(
    () => drafts.filter((draft) => isWithinDays(draft.updated_at, 7)).length,
    [drafts]
  );

  const filteredDrafts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matching = drafts.filter((draft) => {
      const matchesRole = roleFilter === 'ALL' || draft.recipient_role === roleFilter;
      if (!matchesRole) return false;

      if (!query) return true;
      return (
        draft.subject.toLowerCase().includes(query) ||
        draft.purpose.toLowerCase().includes(query) ||
        draft.body.toLowerCase().includes(query) ||
        draft.recipient_role.toLowerCase().includes(query) ||
        draft.tone.toLowerCase().includes(query) ||
        draft.key_points.toLowerCase().includes(query)
      );
    });

    return [...matching].sort((a, b) => {
      if (sortBy === 'updated_asc') {
        return new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
      }
      if (sortBy === 'subject_asc') {
        return a.subject.localeCompare(b.subject);
      }
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
  }, [drafts, roleFilter, searchQuery, sortBy]);

  const hasActiveFilters = searchQuery.trim().length > 0 || roleFilter !== 'ALL';

  const handleConfirmDelete = () => {
    if (!draftPendingDelete) return;
    onDeleteDraft(draftPendingDelete.id);
    setDraftPendingDelete(null);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Your Saved Drafts
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            Access and manage all your previously saved emails.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('compose')}
          className="inline-flex min-h-10 items-center gap-2 self-start rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-800 whitespace-nowrap sm:self-auto"
        >
          <PenSquare className="h-4 w-4" aria-hidden="true" />
          <span>Compose New Email</span>
        </button>
      </div>

      {/* Summary Stats Strip */}
      <section
        aria-label="Saved drafts overview"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Saved Drafts</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {drafts.length}
            </p>
          </div>
          <FileText className="h-5 w-5 text-indigo-700" aria-hidden="true" />
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Recently Updated (Last 7 Days)
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {recentlyUpdatedCount}
            </p>
          </div>
          <Clock className="h-5 w-5 text-violet-700" aria-hidden="true" />
        </div>
      </section>

      {/* Search, Filter, Sort Bar */}
      <section
        aria-label="Filter and search drafts"
        className="rounded-2xl border border-slate-200 bg-white p-4"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-6">
            <label htmlFor="saved-drafts-search" className="sr-only">
              Search drafts
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="saved-drafts-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by subject, purpose, role, or content..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
                aria-label="Clear search text"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Filter by Recipient Role */}
          <div className="relative md:col-span-3">
            <label htmlFor="saved-drafts-role-filter" className="sr-only">
              Filter by recipient role
            </label>
            <Filter
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <select
              id="saved-drafts-role-filter"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as RecipientRole | 'ALL')}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-700 focus:border-indigo-600 focus:outline-none"
            >
              <option value="ALL">All Recipient Roles</option>
              {RECIPIENT_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="relative md:col-span-3">
            <label htmlFor="saved-drafts-sort" className="sr-only">
              Sort drafts
            </label>
            <ArrowUpDown
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <select
              id="saved-drafts-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-700 focus:border-indigo-600 focus:outline-none"
            >
              <option value="updated_desc">Recently Updated</option>
              <option value="updated_asc">Oldest Updated</option>
              <option value="subject_asc">Subject (A–Z)</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="tabular-nums">
              Showing <strong className="text-slate-800">{filteredDrafts.length}</strong> of{' '}
              <strong className="text-slate-800">{drafts.length}</strong> saved drafts
            </span>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setRoleFilter('ALL');
              }}
              className="font-medium text-indigo-700 hover:text-indigo-900"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      {/* Draft List / Empty States */}
      {drafts.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
            <FolderOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            You have no saved drafts yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
            Once you generate and save an email draft, it will stay right here in your browser
            so you can revisit, refine, and copy it anytime.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('compose')}
            className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-800 whitespace-nowrap"
          >
            <PenSquare className="h-4 w-4" aria-hidden="true" />
            <span>Create Your First Email</span>
          </button>
        </section>
      ) : filteredDrafts.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <Search className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            No drafts match your search
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Try adjusting your search keywords or selecting a different recipient role.
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              setRoleFilter('ALL');
            }}
            className="mt-5 inline-flex min-h-10 items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Reset Search &amp; Filters
          </button>
        </section>
      ) : (
        <section aria-label="Saved email drafts" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredDrafts.map((draft) => (
            <article
              key={draft.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-200"
            >
              <div>
                <h3 className="text-base font-semibold text-slate-900 leading-snug">
                  {draft.subject || 'Untitled Draft'}
                </h3>

                {/* Unboxed metadata with typographic separators */}
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                  <span className="font-semibold text-indigo-700">
                    {draft.recipient_role}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{draft.tone} tone</span>
                  <span aria-hidden="true">·</span>
                  <span>{draft.length}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className="font-mono tabular-nums"
                    title={formatDisplayDate(draft.updated_at)}
                  >
                    Updated {formatRelativeTime(draft.updated_at)}
                  </span>
                </div>

                <p className="mt-3 text-xs font-medium text-slate-700">
                  Purpose: <span className="font-normal text-slate-600">{draft.purpose}</span>
                </p>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {getBodyPreview(draft.body, 150)}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDraft(draft)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-indigo-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-800 whitespace-nowrap"
                  >
                    <PenSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open and Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onCopyDraft(draft)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setDraftPendingDelete(draft)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 whitespace-nowrap"
                  aria-label={`Delete draft ${draft.subject}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(draftPendingDelete)}
        title="Delete saved draft?"
        description={
          draftPendingDelete
            ? `Are you sure you want to permanently delete "${draftPendingDelete.subject || 'Untitled Draft'}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Draft"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDraftPendingDelete(null)}
      />
    </div>
  );
}
