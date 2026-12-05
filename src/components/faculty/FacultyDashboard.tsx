import React from 'react';
import {
  FileUp,
  ArrowRight,
  Users,
  BookOpen,
  FileText,
  Sparkles,
  Eye,
} from 'lucide-react';
import { useClassHub } from '@/src/context/ClassHubContext';
import { FACULTY_PROFILE } from '@/src/data/mockData';
import { Button } from '@/src/components/ui/button';
import { FormatTag, PriorityText } from '@/src/components/shared/PriorityLabel';

export function FacultyDashboard() {
  const {
    classes,
    files,
    assignments,
    instructions,
    openFacultyClass,
    openUploadCenter,
    openDocumentPreview,
    navigate,
    getSubjectById,
    getClassById,
  } = useClassHub();

  return (
    <div className="space-y-8">
      {/* Dashboard Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Saturday, November 28, 2026 · Odd Semester 2026–27
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Good morning, Professor
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {FACULTY_PROFILE.name} · {FACULTY_PROFILE.department}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" onClick={() => openUploadCenter('ai')}>
            <Sparkles className="h-4 w-4 text-indigo-600" />
            AI Upload Assistant
          </Button>
          <Button onClick={() => openUploadCenter('folder')}>
            <FileUp className="h-4 w-4" />
            Folder Upload
          </Button>
        </div>
      </section>

      {/* Main Content Split: My Classes (Left 8 cols) + Recent Uploads & Activity (Right 4 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* My Classes */}
        <div className="xl:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">My Classes</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Open a class to manage course folders, notes, and lab schedules
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('classes')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap"
            >
              View all classes
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classes.map((cls) => {
              const classFileCount = files.filter((f) => f.classId === cls.id).length;
              const classAsgnCount = assignments.filter((a) => a.classId === cls.id).length;

              return (
                <div
                  key={cls.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between transition-colors hover:border-slate-300"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      {cls.department} · Semester {cls.semester}
                    </p>
                    <h3 className="mt-1.5 text-lg font-semibold text-slate-900">{cls.name}</h3>

                    <div className="mt-4 grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        <span className="tabular-nums">{cls.studentCount} Students</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                        <span className="tabular-nums">{cls.subjectIds.length} Subjects</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-slate-400" />
                        <span className="tabular-nums">{classFileCount} Files</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <span className="tabular-nums">{classAsgnCount} Assignments</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openUploadCenter('folder', { classId: cls.id })}
                      className="text-xs font-medium text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer"
                    >
                      Quick Upload
                    </button>
                    <Button size="sm" variant="outline" onClick={() => openFacultyClass(cls.id)}>
                      View Class
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side Panel: Recent Uploads & Latest Instructions */}
        <div className="xl:col-span-4 space-y-6">
          {/* Recent Uploads */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Recent Uploads</h2>
              <button
                type="button"
                onClick={() => navigate('classes')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Browse classes
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {files.slice(0, 4).map((file) => {
                const sub = getSubjectById(file.subjectId);
                const cls = getClassById(file.classId);
                return (
                  <div
                    key={file.id}
                    className="px-5 py-3.5 flex items-start justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <FormatTag format={file.format} />
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {file.fileName}
                        </p>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 truncate">
                        {sub?.shortName} · {cls?.name} · {file.uploadedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openDocumentPreview(file.id)}
                      aria-label={`Preview ${file.fileName}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 transition-colors shrink-0 cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Latest Instructions Sent */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Recent Instructions</h2>
              <button
                type="button"
                onClick={() => navigate('instructions')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Manage
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {instructions.slice(0, 3).map((item) => {
                const sub = getSubjectById(item.subjectId);
                return (
                  <div key={item.id} className="px-5 py-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <PriorityText priority={item.priority} />
                      <span className="text-[11px] text-slate-400 tabular-nums">{item.date}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-900 leading-snug">{item.title}</p>
                    <p className="text-xs text-slate-500">
                      {sub?.shortName} · {getClassById(item.classId)?.name}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
