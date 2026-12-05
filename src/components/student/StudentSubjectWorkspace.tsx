import React, { useState } from 'react';
import {
  Folder,
  Search,
  Eye,
  Download,
  ArrowLeft,
  ArrowRight,
  Bot,
  LayoutGrid,
  List,
  FileText,
} from 'lucide-react';
import { useClassHub } from '@/src/context/ClassHubContext';
import { FOLDER_DEFINITIONS, STUDENT_PROFILE } from '@/src/data/mockData';
import { Avatar } from '@/src/components/ui/avatar';
import { Button } from '@/src/components/ui/button';
import { Input, Select } from '@/src/components/ui/input';
import { FormatTag } from '@/src/components/shared/PriorityLabel';
import { cn } from '@/src/lib/utils';

export function StudentSubjectWorkspace() {
  const {
    subjects,
    files,
    assignments,
    selectedSubjectId,
    selectedFolderKey,
    openStudentSubject,
    setSelectedFolderKey,
    clearDrilldown,
    openDocumentPreview,
    navigate,
    addToast,
  } = useClassHub();

  const [searchQuery, setSearchQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'name'>('newest');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const activeSubject = selectedSubjectId
    ? subjects.find((s) => s.id === selectedSubjectId) ?? null
    : null;

  const studentFiles = files.filter((f) => f.classId === STUDENT_PROFILE.classId);

  // Subject Directory View
  if (!activeSubject) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              CSE Year 2 – Section A · {STUDENT_PROFILE.semester}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">My Subjects</h1>
            <p className="mt-1 text-sm text-slate-600">
              Open a subject workspace to access organized folders for notes, lab manuals, and past
              question papers.
            </p>
          </div>
          <Button onClick={() => navigate('ai-assistant')}>
            <Bot className="h-4 w-4" />
            Ask ClassHub AI
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {subjects.map((sub) => {
            const subFiles = studentFiles.filter((f) => f.subjectId === sub.id);
            const subAsgns = assignments.filter(
              (a) => a.classId === STUDENT_PROFILE.classId && a.subjectId === sub.id
            );

            return (
              <div
                key={sub.id}
                className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between hover:border-indigo-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-600">
                      {sub.code}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {sub.credits} Credits
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-slate-900">{sub.name}</h2>
                  <div className="mt-3 flex items-center gap-2.5">
                    <Avatar
                      src={sub.facultyAvatar}
                      alt={sub.facultyName}
                      fallback={sub.facultyName.slice(0, 2).toUpperCase()}
                      size="sm"
                    />
                    <span className="text-sm text-slate-600">{sub.facultyName}</span>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-4 text-xs text-slate-500">
                    <span className="tabular-nums font-medium text-slate-700">
                      {subFiles.length} Uploaded Files
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums font-medium text-slate-700">
                      {subAsgns.length} Assignments
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>7 Folders</span>
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <Button size="sm" onClick={() => openStudentSubject(sub.id)}>
                    Open Subject
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const subjectFiles = studentFiles.filter((f) => f.subjectId === activeSubject.id);

  // Inside a Selected Folder
  if (selectedFolderKey) {
    const folderDef = FOLDER_DEFINITIONS.find((f) => f.key === selectedFolderKey)!;

    const filtered = subjectFiles
      .filter((f) => {
        if (f.folderKey !== selectedFolderKey) return false;
        if (unitFilter !== 'all' && f.unit !== unitFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            f.fileName.toLowerCase().includes(q) ||
            f.title.toLowerCase().includes(q) ||
            f.uploadedBy.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.fileName.localeCompare(b.fileName);
        return b.uploadedAtISO.localeCompare(a.uploadedAtISO);
      });

    return (
      <div className="space-y-6">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setSelectedFolderKey(null)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to {activeSubject.name} folders
            </button>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{folderDef.label}</h1>
            <p className="text-sm text-slate-600">
              {activeSubject.code} · {activeSubject.name} · {activeSubject.facultyName}
            </p>
          </div>

          <Button variant="outline" size="sm" onClick={() => navigate('ai-assistant')}>
            <Bot className="h-4 w-4 text-indigo-600" />
            Ask AI about this folder
          </Button>
        </div>

        {/* Search, Unit Filter, Sort & Layout Controls */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search files in ${folderDef.label}...`}
              className="pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Select
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value)}
              className="w-36"
            >
              <option value="all">All Units</option>
              <option value="Unit 1">Unit 1</option>
              <option value="Unit 2">Unit 2</option>
              <option value="Unit 3">Unit 3</option>
              <option value="Unit 4">Unit 4</option>
              <option value="Unit 5">Unit 5</option>
              <option value="All Units">General</option>
            </Select>

            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'name')}
              className="w-40"
            >
              <option value="newest">Sort: Newest</option>
              <option value="name">Sort: File Name</option>
            </Select>

            <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 border border-slate-200/70">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={cn(
                  'rounded-md p-1.5 transition-colors cursor-pointer',
                  viewMode === 'list'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                )}
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={cn(
                  'rounded-md p-1.5 transition-colors cursor-pointer',
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* File Listing or Empty State */}
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center">
            <div className="mx-auto h-11 w-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">
              No files found in {folderDef.label}
            </h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery || unitFilter !== 'all'
                ? 'Try clearing your search or switching the unit filter.'
                : `Your faculty has not uploaded files to ${activeSubject.shortName} ${folderDef.label} yet.`}
            </p>
            {(searchQuery || unitFilter !== 'all') && (
              <Button
                size="sm"
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSearchQuery('');
                  setUnitFilter('all');
                }}
              >
                Reset Filters
              </Button>
            )}
          </div>
        ) : viewMode === 'list' ? (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden divide-y divide-slate-100">
            {filtered.map((file) => (
              <div
                key={file.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <FormatTag format={file.format} />
                    <p className="text-sm font-semibold text-slate-900 truncate">{file.fileName}</p>
                  </div>
                  <p className="text-xs text-slate-500">
                    {file.unit} · <span className="font-mono tabular-nums">{file.size}</span> ·{' '}
                    Uploaded {file.uploadedAt} by {file.uploadedBy}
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
                    onClick={() =>
                      addToast({
                        title: 'Download started',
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
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((file) => (
              <div
                key={file.id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <FormatTag format={file.format} />
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {file.size}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-slate-900 leading-snug">
                    {file.fileName}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {file.description}
                  </p>
                  <p className="mt-3 text-xs text-slate-400">
                    {file.unit} · {file.uploadedAt}
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => openDocumentPreview(file.id)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() =>
                      addToast({
                        title: 'Download started',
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
            ))}
          </div>
        )}
      </div>
    );
  }

  // Subject Workspace Overview (7 Folders)
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={clearDrilldown}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Subjects
          </button>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {activeSubject.name}
            </h1>
            <span className="font-mono text-xs font-semibold text-indigo-600">
              {activeSubject.code}
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Faculty: {activeSubject.facultyName} · {activeSubject.credits} Credits ·{' '}
            <span className="tabular-nums">{subjectFiles.length} total files</span>
          </p>
        </div>

        <Button onClick={() => navigate('ai-assistant')}>
          <Bot className="h-4 w-4" />
          Ask AI about {activeSubject.shortName}
        </Button>
      </div>

      {/* 7 Folder Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FOLDER_DEFINITIONS.map((folder) => {
          const count = subjectFiles.filter((f) => f.folderKey === folder.key).length;
          return (
            <button
              key={folder.key}
              type="button"
              onClick={() => setSelectedFolderKey(folder.key)}
              className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-all duration-150 hover:border-indigo-300 hover:bg-indigo-50/30 cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <Folder className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                  {count} {count === 1 ? 'file' : 'files'}
                </span>
              </div>
              <h2 className="mt-4 text-sm font-semibold text-slate-900 group-hover:text-indigo-950">
                {folder.label}
              </h2>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">{folder.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
