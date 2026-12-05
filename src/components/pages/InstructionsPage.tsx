import React, { useState } from 'react';
import {
  Check,
  CheckCheck,
  Search,
  Send,
  FileText,
  MailOpen,
  Mail,
} from 'lucide-react';
import { useClassHub } from '@/src/context/ClassHubContext';
import { InstructionCategory } from '@/src/types';
import { Avatar } from '@/src/components/ui/avatar';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { PriorityText } from '@/src/components/shared/PriorityLabel';
import { cn } from '@/src/lib/utils';

const FILTERS: Array<'All' | InstructionCategory> = [
  'All',
  'Important',
  'Lab Instructions',
  'Assignments',
  'Class Announcements',
];

export function InstructionsPage() {
  const {
    role,
    instructions,
    markInstructionRead,
    markAllInstructionsRead,
    openUploadCenter,
    openDocumentPreview,
    getSubjectById,
    getClassById,
  } = useClassHub();

  const [activeFilter, setActiveFilter] = useState<'All' | InstructionCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = instructions.filter((i) => !i.isRead).length;

  const filtered = instructions.filter((item) => {
    if (activeFilter !== 'All') {
      if (activeFilter === 'Important') {
        if (item.priority !== 'Important' && item.priority !== 'Urgent' && item.category !== 'Important') {
          return false;
        }
      } else if (item.category !== activeFilter) {
        return false;
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.facultyName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Instructions</h1>
          <p className="mt-1 text-sm text-slate-600">
            Lab preparation directives, submission rules, and faculty notes ·{' '}
            <span className="font-medium text-slate-800 tabular-nums">{unreadCount} unread</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllInstructionsRead}>
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </Button>
          )}
          {role === 'faculty' && (
            <Button
              size="sm"
              onClick={() =>
                openUploadCenter('folder', {
                  contentType: 'Instruction',
                  folderKey: 'instructions',
                })
              }
            >
              <Send className="h-4 w-4" />
              Send Instruction
            </Button>
          )}
        </div>
      </div>

      {/* Filter Bar & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 overflow-x-auto border border-slate-200/70">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                activeFilter === filter
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="relative lg:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search instructions..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Instruction Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center">
          <p className="text-sm font-semibold text-slate-900">No instructions match this filter</p>
          <p className="mt-1 text-xs text-slate-500">
            Switch categories or clear your search term.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((item) => {
            const sub = getSubjectById(item.subjectId);
            const cls = getClassById(item.classId);

            return (
              <article
                key={item.id}
                className={cn(
                  'rounded-xl border p-5 transition-colors',
                  !item.isRead
                    ? 'border-indigo-200 bg-indigo-50/30'
                    : 'border-slate-200 bg-white'
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                    <PriorityText priority={item.priority} />
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">
                      {sub?.code} {sub?.shortName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{cls?.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.date}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {!item.isRead ? (
                      <span className="text-xs font-semibold text-indigo-700">Unread</span>
                    ) : (
                      <span className="text-xs text-slate-400">Read</span>
                    )}
                    <button
                      type="button"
                      onClick={() => markInstructionRead(item.id, !item.isRead)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {item.isRead ? (
                        <>
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          Mark Unread
                        </>
                      ) : (
                        <>
                          <Check className="h-3.5 w-3.5 text-indigo-600" />
                          Mark Read
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <h2 className="mt-3 text-base font-semibold text-slate-900">{item.title}</h2>
                <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">{item.message}</p>

                <div className="mt-4 pt-3.5 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      src={item.facultyAvatar}
                      alt={item.facultyName}
                      fallback={item.facultyName.slice(0, 2).toUpperCase()}
                      size="sm"
                      className="h-7 w-7"
                    />
                    <span className="text-xs font-medium text-slate-700">{item.facultyName}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-xs text-slate-500">{item.category}</span>
                  </div>

                  {item.sourceFileId && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openDocumentPreview(item.sourceFileId!, item.sourcePage)}
                    >
                      <FileText className="h-3.5 w-3.5 text-indigo-600" />
                      Open Reference PDF
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
