import React, { useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  FileText,
  ClipboardList,
  MessageSquareText,
  Megaphone,
  ArrowRight,
} from 'lucide-react';
import { useClassHub } from '@/src/context/ClassHubContext';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

export function NotificationsPage() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    navigate,
  } = useClassHub();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const visible =
    filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Notifications</h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            {unreadCount} unread updates across your classes and subjects.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 border border-slate-200/70">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer',
                filter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              )}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer',
                filter === 'unread' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              )}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <Button size="sm" variant="outline" onClick={markAllNotificationsRead}>
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </Button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center">
          <div className="mx-auto h-11 w-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
            <Bell className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900">You are all caught up</p>
          <p className="mt-1 text-xs text-slate-500">
            No unread notifications remaining right now.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden divide-y divide-slate-100">
          {visible.map((item) => {
            const Icon =
              item.type === 'material'
                ? FileText
                : item.type === 'assignment'
                  ? ClipboardList
                  : item.type === 'instruction'
                    ? MessageSquareText
                    : Megaphone;

            return (
              <div
                key={item.id}
                className={cn(
                  'p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors',
                  !item.isRead ? 'bg-indigo-50/30' : 'bg-white'
                )}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="h-9 w-9 rounded-lg bg-slate-100 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p
                        className={cn(
                          'text-sm',
                          !item.isRead
                            ? 'font-semibold text-slate-900'
                            : 'font-medium text-slate-700'
                        )}
                      >
                        {item.title}
                      </p>
                      <span className="text-xs text-slate-400 tabular-nums">· {item.timestamp}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!item.isRead && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => markNotificationRead(item.id)}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark read
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      markNotificationRead(item.id);
                      navigate(item.targetSection);
                    }}
                  >
                    Open
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
