import { Info } from 'lucide-react';

interface DemoNoticeProps {
  compact?: boolean;
  isCloudSignedIn?: boolean;
}

export function DemoNotice({ compact = false, isCloudSignedIn = false }: DemoNoticeProps) {
  return (
    <div
      role="note"
      className={`flex items-start gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/70 text-indigo-950 ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-3 text-sm'
      }`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" aria-hidden="true" />
      <p className="leading-relaxed">
        <span className="font-semibold">Demo Mode – Mock email generation is being used.</span>{' '}
        <span className="text-indigo-900/80">
          {isCloudSignedIn
            ? 'Your saved drafts are synced privately to your Google account and are never sent automatically.'
            : 'In Guest Mode, drafts are saved locally in your browser and are never sent automatically.'}
        </span>
      </p>
    </div>
  );
}
