import React, { useState } from 'react';
import {
  Megaphone,
  Pin,
  FileText,
  Check,
  Search,
} from 'lucide-react';
import { useClassHub } from '@/src/context/ClassHubContext';
import { AnnouncementItem } from '@/src/types';
import { Avatar } from '@/src/components/ui/avatar';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { PriorityText } from '@/src/components/shared/PriorityLabel';
import { cn } from '@/src/lib/utils';

export function AnnouncementsPage() {
  const {
    role,
    announcements,
    markAnnouncementRead,
    togglePinAnnouncement,
    openUploadCenter,
    openDocumentPreview,
    getClassById,
    getFileById,
  } = useClassHub();

  const [searchQuery, setSearchQuery] = useState('');

  const filtered = announcements.filter((a) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      a.title.toLowerCase().includes(q) ||
      a.message.toLowerCase().includes(q) ||
      a.facultyName.toLowerCase().includes(q)
    );
  });

  const pinned = filtered.filter((a) => a.isPinned);
  const regular = filtered.filter((a) => !a.isPinned);

  const renderCard = (item: AnnouncementItem) => {
    const cls = getClassById(item.classId);
    const attachment = item.attachmentFileId ? getFileById(item.attachmentFileId) : undefined;

    return (
      <article
        key={item.id}
        className={cn(
          'rounded-xl border p-5 sm:p-6 transition-colors',
          !item.isRead ? 'border-indigo-200 bg-indigo-50/25' : 'border-slate-200 bg-white'
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar
              src={item.facultyAvatar}
              alt={item.facultyName}
              fallback={item.facultyName.slice(0, 2).toUpperCase()}
              size="md"
            />
            <div>
              <p className="text-sm font-semibold text-slate-900">{item.facultyName}</p>
              <p className="text-xs text-slate-500">
                {item.facultyRole} · {cls?.name} · <span className="tabular-nums">{item.date}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <PriorityText priority={item.priority} />
            {item.isPinned && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700">
                <Pin className="h-3.5 w-3.5" />
                Pinned
              </span>
            )}
          </div>
        </div>

        <h2 className="mt-4 text-lg font-semibold text-slate-900 leading-snug">{item.title}</h2>
        <p className="mt-2 text-sm text-slate-700 leading-relaxed">{item.message}</p>

        {attachment && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/80 px-4 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileText className="h-4 w-4 text-indigo-600 shrink-0" />
              <span className="text-xs font-medium text-slate-800 truncate">
                {attachment.fileName}
              </span>
              <span className="font-mono text-[11px] text-slate-400 shrink-0">
                {attachment.size}
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs"
              onClick={() => openDocumentPreview(attachment.id)}
            >
              Preview
            </Button>
          </div>
        )}

        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            {item.isRead ? 'Read' : 'Unread announcement'}
          </span>

          <div className="flex items-center gap-2">
            {role === 'faculty' && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => togglePinAnnouncement(item.id)}
              >
                <Pin className="h-3.5 w-3.5" />
                {item.isPinned ? 'Unpin' : 'Pin'}
              </Button>
            )}
            {!item.isRead && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => markAnnouncementRead(item.id)}
              >
                <Check className="h-3.5 w-3.5 text-indigo-600" />
                Acknowledge
              </Button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Announcements</h1>
          <p className="mt-1 text-sm text-slate-600">
            Official academic schedules, exam notices, and department updates.
          </p>
        </div>

        {role === 'faculty' && (
          <Button
            onClick={() =>
              openUploadCenter('folder', {
                contentType: 'Announcement',
                folderKey: 'announcements',
              })
            }
          >
            <Megaphone className="h-4 w-4" />
            Post Announcement
          </Button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search announcements..."
          className="pl-10"
        />
      </div>

      {pinned.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-500">Pinned Announcements</h2>
          <div className="space-y-4">{pinned.map(renderCard)}</div>
        </section>
      )}

      {regular.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-500">Recent Feed</h2>
          <div className="space-y-4">{regular.map(renderCard)}</div>
        </section>
      )}

      {filtered.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">
          No announcements match your search.
        </div>
      )}
    </div>
  );
}
