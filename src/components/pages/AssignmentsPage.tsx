import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardPlus,
  Clock,
  FileText,
  Search,
  RotateCcw,
} from 'lucide-react';
import { useClassHub } from '@/src/context/ClassHubContext';
import { AssignmentItem, AssignmentStatus } from '@/src/types';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Dialog } from '@/src/components/ui/dialog';
import { AssignmentStatusText } from '@/src/components/shared/PriorityLabel';
import { cn, formatRelativeCountdown } from '@/src/lib/utils';

const TABS: Array<'All' | AssignmentStatus> = ['All', 'Pending', 'Completed', 'Overdue'];

export function AssignmentsPage() {
  const {
    role,
    assignments,
    toggleAssignmentStatus,
    openUploadCenter,
    openDocumentPreview,
    getSubjectById,
    getClassById,
    getFileById,
  } = useClassHub();

  const [activeTab, setActiveTab] = useState<'All' | AssignmentStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentItem | null>(null);

  const counts = {
    All: assignments.length,
    Pending: assignments.filter((a) => a.status === 'Pending').length,
    Completed: assignments.filter((a) => a.status === 'Completed').length,
    Overdue: assignments.filter((a) => a.status === 'Overdue').length,
  };

  const filtered = assignments.filter((asgn) => {
    if (activeTab !== 'All' && asgn.status !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const sub = getSubjectById(asgn.subjectId);
      return (
        asgn.title.toLowerCase().includes(q) ||
        asgn.description.toLowerCase().includes(q) ||
        (sub?.name.toLowerCase().includes(q) ?? false)
      );
    }
    return true;
  });

  // Keep modal synced with latest assignment status
  const liveSelectedAssignment = selectedAssignment
    ? assignments.find((a) => a.id === selectedAssignment.id) ?? null
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Assignments</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track deadlines, download problem sheets, and manage submission status.
          </p>
        </div>

        {role === 'faculty' && (
          <Button
            onClick={() =>
              openUploadCenter('folder', {
                contentType: 'Assignment',
                folderKey: 'assignments',
              })
            }
          >
            <ClipboardPlus className="h-4 w-4" />
            Create Assignment
          </Button>
        )}
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 border border-slate-200/70 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                'rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5',
                activeTab === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <span>{tab}</span>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {counts[tab]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assignments or subject..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Assignment Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center">
          <p className="text-sm font-semibold text-slate-900">
            No {activeTab === 'All' ? '' : activeTab.toLowerCase()} assignments
          </p>
          <p className="mt-1 text-xs text-slate-500">
            All tasks in this view are cleared or filtered out.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((asgn) => {
            const sub = getSubjectById(asgn.subjectId);
            const cls = getClassById(asgn.classId);
            const countdown = formatRelativeCountdown(asgn.dueDateISO);
            const isUrgent =
              asgn.status !== 'Completed' &&
              (countdown.urgency === 'overdue' || countdown.urgency === 'urgent');

            return (
              <div
                key={asgn.id}
                className={cn(
                  'rounded-xl border bg-white p-5 flex flex-col justify-between transition-colors',
                  isUrgent
                    ? 'border-red-200 hover:border-red-300'
                    : 'border-slate-200 hover:border-slate-300'
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                      <span className="font-mono font-semibold text-indigo-600">{sub?.code}</span>{' '}
                      · {sub?.name}
                    </p>
                    <AssignmentStatusText status={asgn.status} />
                  </div>

                  <h2 className="mt-2 text-base font-semibold text-slate-900 leading-snug">
                    {asgn.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                    {asgn.description}
                  </p>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-slate-400">Assigned By</p>
                      <p className="mt-0.5 font-medium text-slate-800">{asgn.facultyName}</p>
                      <p className="text-[11px] text-slate-400 tabular-nums">
                        On {asgn.assignedDate}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Due Date</p>
                      <p className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">
                        {asgn.dueDate}
                      </p>
                      <p
                        className={cn(
                          'text-[11px] font-mono font-semibold tabular-nums',
                          asgn.status === 'Completed'
                            ? 'text-emerald-700'
                            : isUrgent
                              ? 'text-red-600'
                              : countdown.urgency === 'soon'
                                ? 'text-amber-700'
                                : 'text-slate-500'
                        )}
                      >
                        {asgn.status === 'Completed' ? 'Submitted' : countdown.label}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                  <span className="text-xs text-slate-500 tabular-nums">
                    {role === 'faculty'
                      ? `${asgn.submissionsCount}/${asgn.totalStudents} submitted · ${cls?.name}`
                      : `Max marks: ${asgn.maxMarks}`}
                  </span>

                  <div className="flex items-center gap-2">
                    {role === 'student' && (
                      <Button
                        size="sm"
                        variant={asgn.status === 'Completed' ? 'ghost' : 'outline'}
                        onClick={() => toggleAssignmentStatus(asgn.id)}
                      >
                        {asgn.status === 'Completed' ? (
                          <>
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reopen
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            Mark Done
                          </>
                        )}
                      </Button>
                    )}
                    <Button size="sm" onClick={() => setSelectedAssignment(asgn)}>
                      View Assignment
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Assignment Detail Dialog */}
      <Dialog
        open={!!liveSelectedAssignment}
        onClose={() => setSelectedAssignment(null)}
        title={liveSelectedAssignment?.title}
        description={
          liveSelectedAssignment
            ? `${getSubjectById(liveSelectedAssignment.subjectId)?.code} · ${
                getSubjectById(liveSelectedAssignment.subjectId)?.name
              } · ${getClassById(liveSelectedAssignment.classId)?.name}`
            : undefined
        }
        maxWidthClass="max-w-xl"
      >
        {liveSelectedAssignment && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <AssignmentStatusText status={liveSelectedAssignment.status} />
              <div className="flex items-center gap-4 text-xs text-slate-500 font-mono tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Due {liveSelectedAssignment.dueDate}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {liveSelectedAssignment.maxMarks} Marks
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-900">Assignment Instructions</p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {liveSelectedAssignment.description}
              </p>
            </div>

            {liveSelectedAssignment.attachmentFileId && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="h-5 w-5 text-indigo-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {getFileById(liveSelectedAssignment.attachmentFileId)?.fileName ??
                        'Assignment Sheet.pdf'}
                    </p>
                    <p className="text-xs text-slate-500">Attached problem specification</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openDocumentPreview(liveSelectedAssignment.attachmentFileId!)}
                >
                  Open File
                </Button>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Faculty: {liveSelectedAssignment.facultyName}
              </span>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setSelectedAssignment(null)}>
                  Close
                </Button>
                <Button
                  size="sm"
                  onClick={() => toggleAssignmentStatus(liveSelectedAssignment.id)}
                >
                  {liveSelectedAssignment.status === 'Completed'
                    ? 'Mark as Pending'
                    : 'Mark as Completed'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
