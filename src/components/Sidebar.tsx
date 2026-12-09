import { useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  PenSquare,
  Settings,
  X,
} from 'lucide-react';
import { AuthSession, PageId, StudentProfile } from '../types/email';
import { getInitials } from '../utils/formatters';

interface SidebarProps {
  activePage: PageId;
  draftCount: number;
  profile: StudentProfile;
  session: AuthSession;
  collapsed: boolean;
  mobileOpen: boolean;
  onNavigate: (page: PageId) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onOpenSettings: () => void;
  onSignOut: () => void;
  onGoogleSignIn: () => void;
}

interface NavItemConfig {
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
  count?: number;
}

export function Sidebar({
  activePage,
  draftCount,
  profile,
  session,
  collapsed,
  mobileOpen,
  onNavigate,
  onToggleCollapse,
  onCloseMobile,
  onOpenSettings,
  onSignOut,
  onGoogleSignIn,
}: SidebarProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const navItems: NavItemConfig[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'compose', label: 'Compose Email', icon: PenSquare },
    { id: 'saved', label: 'Saved Drafts', icon: FolderOpen, count: draftCount },
    { id: 'tips', label: 'Writing Tips', icon: BookOpen },
    { id: 'about', label: 'About', icon: Info },
  ];

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    onCloseMobile();
  };

  const renderSidebarContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;
    const showPhoto = Boolean(session.photoURL) && !avatarFailed;

    return (
      <div className="flex h-full flex-col bg-white border-r border-slate-200">
        {/* Brand Header */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-slate-200 px-4 ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2.5 text-left focus-visible:rounded-lg"
            title="Smart Email Writing Assistant"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-700 text-white">
              <Mail className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            {!isCompact && (
              <span className="font-display text-[15px] font-bold tracking-tight text-slate-900 whitespace-nowrap">
                Smart Email
              </span>
            )}
          </button>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activePage === item.id || (item.id === 'compose' && activePage === 'editor');

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                title={isCompact ? item.label : undefined}
                className={`group flex w-full min-h-11 items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isCompact ? 'justify-center' : 'justify-between gap-3'
                } ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-800'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 ${
                      isActive
                        ? 'text-indigo-700'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                  {!isCompact && <span className="truncate whitespace-nowrap">{item.label}</span>}
                </span>

                {!isCompact && typeof item.count === 'number' && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-indigo-700 font-semibold' : 'text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          {isCompact && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={onToggleCollapse}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </nav>

        {/* Bottom User Profile, Settings & Auth Action */}
        <div className="shrink-0 border-t border-slate-200 p-3 space-y-1">
          <div
            className={`flex items-center gap-3 rounded-xl px-2 py-2 ${
              isCompact ? 'justify-center' : ''
            }`}
          >
            {showPhoto ? (
              <img
                src={session.photoURL ?? ''}
                alt={profile.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-9 w-9 shrink-0 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-700 to-violet-700 text-xs font-semibold text-white"
                aria-hidden="true"
              >
                {getInitials(profile.name)}
              </div>
            )}
            {!isCompact && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">{profile.name}</p>
                <p className="truncate text-xs text-slate-500">
                  {session.mode === 'firebase'
                    ? session.email || profile.roleLabel
                    : `${profile.roleLabel} · Guest`}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onCloseMobile();
            }}
            title={isCompact ? 'Settings' : undefined}
            className={`flex w-full min-h-10 items-center rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 ${
              isCompact ? 'justify-center' : 'gap-3'
            }`}
          >
            <Settings className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            {!isCompact && <span className="whitespace-nowrap">Settings</span>}
          </button>

          {session.mode === 'firebase' ? (
            <button
              type="button"
              onClick={() => {
                onSignOut();
                onCloseMobile();
              }}
              title={isCompact ? 'Sign Out' : undefined}
              className={`flex w-full min-h-10 items-center rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 ${
                isCompact ? 'justify-center' : 'gap-3'
              }`}
            >
              <LogOut className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              {!isCompact && <span className="whitespace-nowrap">Sign Out</span>}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onGoogleSignIn();
                onCloseMobile();
              }}
              title={isCompact ? 'Sign In with Google' : undefined}
              className={`flex w-full min-h-10 items-center rounded-xl px-3 py-2 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50 ${
                isCompact ? 'justify-center' : 'gap-3'
              }`}
            >
              <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isCompact && <span className="whitespace-nowrap">Sign In with Google</span>}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden md:block shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[256px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-xl">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
