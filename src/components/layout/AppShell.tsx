import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  MessageSquareText,
  Bot,
  Settings,
  Bell,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Check,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { useClassHub } from '@/src/context/ClassHubContext';
import { FACULTY_PROFILE, STUDENT_PROFILE, FOLDER_DEFINITIONS } from '@/src/data/mockData';
import { NavSection } from '@/src/types';
import { Avatar } from '@/src/components/ui/avatar';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'classes', label: 'My Classes', icon: GraduationCap },
  { id: 'instructions', label: 'Instructions', icon: MessageSquareText },
  { id: 'ai-assistant', label: 'AI Assistant', icon: Bot },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    role,
    setRole,
    activeSection,
    navigate,
    notifications,
    instructions,
    markNotificationRead,
    markAllNotificationsRead,
    selectedClassId,
    selectedSubjectId,
    selectedFolderKey,
    getClassById,
    getSubjectById,
    clearDrilldown,
    setSelectedFolderKey,
  } = useClassHub();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;
  const unreadInstructionsCount = instructions.filter((i) => !i.isRead).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const profile = role === 'faculty' ? FACULTY_PROFILE : STUDENT_PROFILE;

  // Build contextual breadcrumbs
  const sectionLabel =
    activeSection === 'notifications'
      ? 'Notifications'
      : NAV_ITEMS.find((n) => n.id === activeSection)?.label ?? 'Overview';

  const selectedClass = selectedClassId ? getClassById(selectedClassId) : null;
  const selectedSubject = selectedSubjectId ? getSubjectById(selectedSubjectId) : null;
  const selectedFolderDef = selectedFolderKey
    ? FOLDER_DEFINITIONS.find((f) => f.key === selectedFolderKey)
    : null;

  const handleNavClick = (section: NavSection) => {
    navigate(section);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Collapsible Left Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 border-r border-slate-200 bg-white transition-[width] duration-200 sticky top-0 h-screen z-30',
          sidebarCollapsed ? 'w-[76px]' : 'w-[252px]'
        )}
      >
        {/* Brand Row */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200">
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer focus-visible:outline-none"
          >
            <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <BookOpen className="h-4 w-4" />
            </div>
            {!sidebarCollapsed && (
              <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
                ClassHub AI
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const showCount =
              item.id === 'instructions' && unreadInstructionsCount > 0
                ? unreadInstructionsCount
                : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                className={cn(
                  'w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
                  sidebarCollapsed && 'justify-center px-0'
                )}
              >
                <Icon
                  className={cn(
                    'h-[18px] w-[18px] shrink-0',
                    isActive ? 'text-indigo-600' : 'text-slate-400'
                  )}
                />
                {!sidebarCollapsed && (
                  <>
                    <span className="truncate flex-1 text-left">{item.label}</span>
                    {showCount !== null && (
                      <span className="font-mono text-xs font-semibold text-indigo-700 tabular-nums">
                        {showCount}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* Role Switcher & Profile Footer in Sidebar */}
        <div className="border-t border-slate-200 p-3 space-y-3">
          {!sidebarCollapsed && (
            <div className="space-y-1.5">
              <p className="px-1 text-[11px] font-medium text-slate-400">Preview Portal</p>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setRole('faculty')}
                  className={cn(
                    'rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                    role === 'faculty'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  Faculty
                </button>
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={cn(
                    'rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                    role === 'student'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  Student
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate('settings')}
            className={cn(
              'w-full flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-slate-100/80 transition-colors cursor-pointer text-left',
              sidebarCollapsed && 'justify-center'
            )}
          >
            <Avatar
              src={profile.avatar}
              alt={profile.name}
              fallback={profile.initials}
              size="sm"
            />
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 truncate">{profile.name}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {role === 'faculty' ? 'Faculty · CSE' : 'CSE Year 2 · Sec A'}
                </p>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] bg-white h-full flex flex-col border-r border-slate-200 shadow-xl">
            <div className="h-14 flex items-center justify-between px-4 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                  <BookOpen className="h-4 w-4" />
                </div>
                <span className="font-display text-base font-bold text-slate-900">
                  ClassHub AI
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-slate-100">
              <p className="text-[11px] font-medium text-slate-400 mb-1.5">Switch Portal</p>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setRole('faculty');
                    setMobileMenuOpen(false);
                  }}
                  className={cn(
                    'rounded-md py-2 text-xs font-medium transition-colors',
                    role === 'faculty' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  )}
                >
                  Faculty Portal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRole('student');
                    setMobileMenuOpen(false);
                  }}
                  className={cn(
                    'rounded-md py-2 text-xs font-medium transition-colors',
                    role === 'student' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  )}
                >
                  Student Portal
                </button>
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-[18px] w-[18px]',
                        isActive ? 'text-indigo-600' : 'text-slate-400'
                      )}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar (Compact 56px mobile, 64px desktop) */}
        <header className="sticky top-0 z-20 h-14 lg:h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Contextual Breadcrumb Trail */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg p-2 -ml-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              <button
                type="button"
                onClick={() => {
                  clearDrilldown();
                  navigate('overview');
                }}
                className="text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 hidden sm:inline cursor-pointer"
              >
                {role === 'faculty' ? 'Faculty' : 'Student'}
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0 hidden sm:inline" />
              <button
                type="button"
                onClick={() => {
                  clearDrilldown();
                  navigate(activeSection);
                }}
                className={cn(
                  'whitespace-nowrap truncate cursor-pointer transition-colors',
                  selectedClass || selectedSubject
                    ? 'text-slate-500 hover:text-slate-900'
                    : 'font-semibold text-slate-900'
                )}
              >
                {sectionLabel}
              </button>

              {selectedClass && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                  <button
                    type="button"
                    onClick={() => setSelectedFolderKey(null)}
                    className={cn(
                      'whitespace-nowrap truncate max-w-[160px] sm:max-w-none cursor-pointer transition-colors',
                      selectedFolderDef
                        ? 'text-slate-500 hover:text-slate-900'
                        : 'font-semibold text-slate-900'
                    )}
                  >
                    {selectedClass.name}
                  </button>
                </>
              )}

              {selectedSubject && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                  <button
                    type="button"
                    onClick={() => setSelectedFolderKey(null)}
                    className={cn(
                      'whitespace-nowrap truncate max-w-[140px] sm:max-w-none cursor-pointer transition-colors',
                      selectedFolderDef
                        ? 'text-slate-500 hover:text-slate-900'
                        : 'font-semibold text-slate-900'
                    )}
                  >
                    {selectedSubject.name}
                  </button>
                </>
              )}

              {selectedFolderDef && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0 hidden md:inline" />
                  <span className="font-semibold text-slate-900 whitespace-nowrap truncate hidden md:inline">
                    {selectedFolderDef.label}
                  </span>
                </>
              )}
            </nav>
          </div>

          {/* Right: Compact Role Switch (tablet/desktop), Primary CTA, Notifications, Profile */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Quick Role Switcher visible on tablet+ */}
            <div className="hidden md:flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200/70">
              <button
                type="button"
                onClick={() => setRole('faculty')}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                  role === 'faculty'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Faculty
              </button>
              <button
                type="button"
                onClick={() => setRole('student')}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                  role === 'student'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Student
              </button>
            </div>

            {role === 'student' && (
              <Button size="sm" onClick={() => navigate('ai-assistant')}>
                <Bot className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Ask ClassHub AI</span>
                <span className="sm:hidden">Ask AI</span>
              </Button>
            )}

            {/* Notification Bell Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Open notifications"
                className="relative h-9 w-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-indigo-600 text-[10px] font-mono font-semibold text-white flex items-center justify-center tabular-nums">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 bg-white shadow-xl z-40 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Notifications</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {unreadNotifCount} unread updates
                      </p>
                    </div>
                    {unreadNotifCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(item.id);
                          navigate(item.targetSection);
                          setNotifOpen(false);
                        }}
                        className={cn(
                          'w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer flex items-start gap-3',
                          !item.isRead && 'bg-indigo-50/40'
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className={cn(
                                'text-xs truncate',
                                !item.isRead
                                  ? 'font-semibold text-slate-900'
                                  : 'font-medium text-slate-700'
                              )}
                            >
                              {item.title}
                            </p>
                            <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                              {item.timestamp}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 px-4 py-2.5 bg-slate-50/70">
                    <button
                      type="button"
                      onClick={() => {
                        navigate('notifications');
                        setNotifOpen(false);
                      }}
                      className="w-full text-center text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                    >
                      View all notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate('settings')}
              aria-label="Account settings"
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer"
            >
              <Avatar
                src={profile.avatar}
                alt={profile.name}
                fallback={profile.initials}
                size="sm"
              />
            </button>
          </div>
        </header>

        {/* Main Scrollable Viewport */}
        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </main>
      </div>

      {/* Floating Student AI Assistant Quick-Access Button (when not on AI Assistant screen) */}
      {role === 'student' && activeSection !== 'ai-assistant' && (
        <button
          type="button"
          onClick={() => navigate('ai-assistant')}
          aria-label="Open ClassHub AI Assistant"
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-indigo-600 text-white px-4 h-11 shadow-lg hover:bg-indigo-700 transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
        >
          <Bot className="h-4 w-4" />
          <span className="text-sm font-medium whitespace-nowrap">ClassHub AI</span>
        </button>
      )}
    </div>
  );
}
