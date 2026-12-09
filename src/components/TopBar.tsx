import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  LogIn,
  LogOut,
  Menu,
  PenSquare,
  Search,
  Settings,
  X,
} from 'lucide-react';
import {
  ActivityNotification,
  AuthSession,
  PageId,
  StudentProfile,
} from '../types/email';
import { formatRelativeTime, getInitials } from '../utils/formatters';

interface TopBarProps {
  activePage: PageId;
  profile: StudentProfile;
  session: AuthSession;
  globalSearch: string;
  notifications: ActivityNotification[];
  onGlobalSearchChange: (value: string) => void;
  onOpenMobileMenu: () => void;
  onNavigate: (page: PageId) => void;
  onOpenSettings: () => void;
  onMarkAllRead: () => void;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
}

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  compose: 'Compose Email',
  editor: 'Draft Editor',
  saved: 'Saved Drafts',
  tips: 'Writing Tips',
  about: 'About',
};

export function TopBar({
  activePage,
  profile,
  session,
  globalSearch,
  notifications,
  onGlobalSearchChange,
  onOpenMobileMenu,
  onNavigate,
  onOpenSettings,
  onMarkAllRead,
  onGoogleSignIn,
  onSignOut,
}: TopBarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const showSearch = activePage === 'dashboard' || activePage === 'saved';
  const showPhoto = Boolean(session.photoURL) && !avatarFailed;

  useEffect(() => {
    if (!notifOpen && !accountOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKey);
    };
  }, [notifOpen, accountOpen]);

  const handleSearchInput = (value: string) => {
    onGlobalSearchChange(value);
    if (activePage === 'dashboard' && value.trim().length > 0) {
      onNavigate('saved');
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      {/* Left: Mobile Menu + Current Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
            {PAGE_TITLES[activePage]}
          </h1>
        </div>
      </div>

      {/* Right: Contextual Search, New Draft CTA, Notifications, Account Menu */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {showSearch && (
          <div className="relative hidden sm:block w-52 lg:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="Search saved drafts..."
              aria-label="Search saved drafts"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {globalSearch && (
              <button
                type="button"
                onClick={() => onGlobalSearchChange('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {activePage !== 'compose' && activePage !== 'editor' && (
          <button
            type="button"
            onClick={() => onNavigate('compose')}
            className="hidden sm:inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-700 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-800 whitespace-nowrap shrink-0"
          >
            <PenSquare className="h-4 w-4" aria-hidden="true" />
            <span>New Draft</span>
          </button>
        )}

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setAccountOpen(false);
            }}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
            aria-expanded={notifOpen}
            aria-haspopup="true"
          >
            <Bell className="h-4.5 w-4.5" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-indigo-700 px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white shadow-xl"
              role="region"
              aria-label="Recent activity notifications"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-sm font-semibold text-slate-900">Activity</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:text-indigo-900"
                  >
                    <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-slate-500">
                    No recent activity yet.
                  </p>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`px-4 py-3 ${item.read ? 'bg-white' : 'bg-indigo-50/40'}`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-medium text-slate-900">{item.title}</p>
                        <span className="shrink-0 font-mono text-[11px] text-slate-400 tabular-nums">
                          {formatRelativeTime(item.timestamp)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Account Menu Popover */}
        <div className="relative" ref={accountRef}>
          <button
            type="button"
            onClick={() => {
              setAccountOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full ring-2 ring-white transition-transform hover:scale-[1.03]"
            aria-label={`Open account menu for ${profile.name}`}
            aria-expanded={accountOpen}
            aria-haspopup="true"
            title={`${profile.name}${session.email ? ` (${session.email})` : ''}`}
          >
            {showPhoto ? (
              <img
                src={session.photoURL ?? ''}
                alt={profile.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-10 w-10 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-700 to-violet-700 text-xs font-semibold text-white">
                {getInitials(profile.name)}
              </span>
            )}
          </button>

          {accountOpen && (
            <div
              className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white shadow-xl"
              role="menu"
              aria-label="Account options"
            >
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {profile.name}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {session.mode === 'firebase'
                    ? session.email || 'Signed in with Google'
                    : 'Guest Demo Mode · Local storage'}
                </p>
              </div>

              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountOpen(false);
                    onOpenSettings();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <Settings className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>Profile &amp; Preferences</span>
                </button>

                {session.mode === 'firebase' ? (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountOpen(false);
                      onSignOut();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountOpen(false);
                      onGoogleSignIn();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>Sign In with Google</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
