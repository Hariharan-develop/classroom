import React from 'react';
import {
  ArrowRight,
  Bot,
  Calendar,
  Check,
  Download,
  Eye,
  FileText,
  BookOpen,
} from 'lucide-react';
import { useClassHub } from '@/src/context/ClassHubContext';
import { STUDENT_PROFILE } from '@/src/data/mockData';
import { Avatar } from '@/src/components/ui/avatar';
import { Button } from '@/src/components/ui/button';
import {
  AssignmentStatusText,
  FormatTag,
  PriorityText,
} from '@/src/components/shared/PriorityLabel';
import { cn, formatRelativeCountdown } from '@/src/lib/utils';

export function StudentDashboard() {
  const {
    subjects,
    files,
    assignments,
    instructions,
    openStudentSubject,
    openDocumentPreview,
    markInstructionRead,
    navigate,
    getSubjectById,
    addToast,
  } = useClassHub();

  const studentFiles = files.filter((f) => f.classId === STUDENT_PROFILE.classId);
  const studentAssignments = assignments.filter((a) => a.classId === STUDENT_PROFILE.classId);
  const studentInstructions = instructions.filter((i) => i.classId === STUDENT_PROFILE.classId);
  const upcomingAssignments = studentAssignments.filter((a) => a.status !== 'Completed');
  const unreadInstructions = studentInstructions.filter((i) => !i.isRead).length;

  return (
    <div className="space-y-8">
      {/* Student Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {STUDENT_PROFILE.department} · Year {STUDENT_PROFILE.year} · Section{' '}
            {STUDENT_PROFILE.section} · {STUDENT_PROFILE.semester}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, Student 👋
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {STUDENT_PROFILE.name} ({STUDENT_PROFILE.rollNo}) ·{' '}
            <span className="tabular-nums">{unreadInstructions} unread instructions</span> ·{' '}
            <span className="tabular-nums">{upcomingAssignments.length} upcoming deadlines</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" onClick={() => navigate('classes')}>
            <BookOpen className="h-4 w-4" />
            My Subjects
          </Button>
          <Button onClick={() => navigate('ai-assistant')}>
            <Bot className="h-4 w-4" />
            Ask ClassHub AI
          </Button>
        </div>
      </section>

      {/* Top Row: Latest Instructions (7 cols) + Upcoming Assignments (5 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Latest Instructions */}
        <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Latest Instructions</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Direct updates from your subject faculty
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('instructions')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap"
            >
              View all
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {studentInstructions.slice(0, 3).map((item) => {
              const sub = getSubjectById(item.subjectId);
              return (
                <div
                  key={item.id}
                  className={cn(
                    'p-5 transition-colors',
                    !item.isRead ? 'bg-indigo-50/35' : 'bg-white'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 text-xs text-slate-500">
                      <PriorityText priority={item.priority} />
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-700">{sub?.shortName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.date}</span>
                    </div>

                    {!item.isRead ? (
                      <button
                        type="button"
                        onClick={() => markInstructionRead(item.id, true)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Mark read
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Read</span>
                    )}
                  </div>

                  <h3 className="mt-2 text-sm font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.message}</p>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">By {item.facultyName}</span>
                    {item.sourceFileId && (
                      <button
                        type="button"
                        onClick={() => openDocumentPreview(item.sourceFileId!, item.sourcePage)}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
                      >
                        View reference document
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Assignments */}
        <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Upcoming Assignments</h2>
              <p className="text-xs text-slate-500 mt-0.5">Track due dates and submission status</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('classes')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap"
            >
              Browse subjects
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {studentAssignments.slice(0, 4).map((asgn) => {
              const sub = getSubjectById(asgn.subjectId);
              const countdown = formatRelativeCountdown(asgn.dueDateISO);
              return (
                <div
                  key={asgn.id}
                  className="px-5 py-4 hover:bg-slate-50/70 transition-colors space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        {sub?.code} · {sub?.shortName}
                      </p>
                      <h3 className="mt-0.5 text-sm font-semibold text-slate-900 leading-snug">
                        {asgn.title}
                      </h3>
                    </div>
                    <AssignmentStatusText status={asgn.status} />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-500 font-mono tabular-nums">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Due {asgn.dueDate}
                    </span>
                    <span
                      className={cn(
                        'font-mono font-medium tabular-nums',
                        asgn.status === 'Completed'
                          ? 'text-emerald-700'
                          : countdown.urgency === 'overdue' || countdown.urgency === 'urgent'
                            ? 'text-red-600'
                            : countdown.urgency === 'soon'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                      )}
                    >
                      {asgn.status === 'Completed' ? 'Submitted' : countdown.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* My Subjects Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">My Subjects</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Open any subject to browse notes, lab manuals, PPTs, and past papers
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('classes')}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            All subjects
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {subjects.map((sub) => {
            const matCount = studentFiles.filter((f) => f.subjectId === sub.id).length;
            const asgnCount = studentAssignments.filter((a) => a.subjectId === sub.id).length;

            return (
              <div
                key={sub.id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between hover:border-indigo-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-600">
                      {sub.code}
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {sub.credits} Credits
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-semibold text-slate-900 leading-snug">
                    {sub.name}
                  </h3>

                  <div className="mt-3 flex items-center gap-2">
                    <Avatar
                      src={sub.facultyAvatar}
                      alt={sub.facultyName}
                      fallback={sub.facultyName.slice(0, 2).toUpperCase()}
                      size="sm"
                      className="h-6 w-6 text-[10px]"
                    />
                    <span className="text-xs text-slate-600 truncate">{sub.facultyName}</span>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <FileText className="h-3.5 w-3.5 text-slate-400" />
                      {matCount} Materials
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                      {asgnCount} Tasks
                    </span>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  className="mt-4 w-full justify-between"
                  onClick={() => openStudentSubject(sub.id)}
                >
                  Open Subject
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Materials */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent Materials</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest PDFs, slides, and manuals uploaded for CSE Year 2 – Section A
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('classes')}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Browse subjects
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {studentFiles.slice(0, 5).map((file) => {
            const sub = getSubjectById(file.subjectId);
            return (
              <div
                key={file.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2.5">
                    <FormatTag format={file.format} />
                    <p className="text-sm font-medium text-slate-900 truncate">{file.fileName}</p>
                  </div>
                  <p className="text-xs text-slate-500">
                    {sub?.name} · {file.unit} · <span className="font-mono">{file.size}</span> ·{' '}
                    {file.uploadedAt}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openDocumentPreview(file.id)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      addToast({
                        title: 'Downloading file',
                        description: `${file.fileName} (${file.size})`,
                        variant: 'success',
                      })
                    }
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
