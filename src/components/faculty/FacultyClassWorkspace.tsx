import React, { useState } from 'react';
import {
  Folder,
  FolderPlus,
  Upload,
  Search,
  Trash2,
  Eye,
  Pencil,
  ArrowLeft,
  Users,
  BookOpen,
  Megaphone,
  FileText,
  Download,
} from 'lucide-react';
import { useClassHub } from '@/src/context/ClassHubContext';
import { FOLDER_DEFINITIONS } from '@/src/data/mockData';
import { ContentType, FolderKey } from '@/src/types';
import { Button } from '@/src/components/ui/button';
import { Input, Select } from '@/src/components/ui/input';
import { Dialog } from '@/src/components/ui/dialog';
import { ConfirmDialog } from '@/src/components/shared/ConfirmDialog';
import { FormatTag } from '@/src/components/shared/PriorityLabel';

function folderKeyToContentType(key: FolderKey): ContentType {
  switch (key) {
    case 'notes':
      return 'Notes';
    case 'assignments':
      return 'Assignment';
    case 'lab-manuals':
      return 'Lab Manual';
    case 'instructions':
      return 'Instruction';
    case 'announcements':
      return 'Announcement';
    case 'ppt':
      return 'PPT / Study Material';
    case 'question-papers':
      return 'Previous Question Papers';
  }
}

export function FacultyClassWorkspace() {
  const {
    classes,
    subjects,
    files,
    announcements,
    customFolders,
    folderAliases,
    selectedClassId,
    selectedFolderKey,
    openFacultyClass,
    setSelectedFolderKey,
    clearDrilldown,
    openUploadCenter,
    openDocumentPreview,
    deleteFile,
    createSubfolder,
    renameFolderDisplay,
    getSubjectById,
    addToast,
  } = useClassHub();

  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');

  const [newSubfolderOpen, setNewSubfolderOpen] = useState(false);
  const [newSubfolderName, setNewSubfolderName] = useState('');

  const [renameTarget, setRenameTarget] = useState<{
    id: string;
    currentName: string;
    isCustom: boolean;
  } | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const [fileToDelete, setFileToDelete] = useState<string | null>(null);

  // If no class is selected, display the All Classes Directory
  const activeClass = selectedClassId
    ? classes.find((c) => c.id === selectedClassId) ?? null
    : null;

  if (!activeClass) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Classes</h1>
            <p className="mt-1 text-sm text-slate-600">
              Select a class section to manage folders, notes, assignments, and student materials.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {classes.map((cls) => {
            const clsFiles = files.filter((f) => f.classId === cls.id);
            const clsSubjects = subjects.filter((s) => cls.subjectIds.includes(s.id));

            return (
              <div
                key={cls.id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <p className="text-xs text-slate-500">
                    {cls.department} · Year {cls.year} · Section {cls.section}
                  </p>
                  <h2 className="mt-1.5 text-lg font-semibold text-slate-900">{cls.name}</h2>
                  <p className="mt-2 text-xs text-slate-500">
                    Subjects: {clsSubjects.map((s) => s.shortName).join(', ')}
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-4 text-xs text-slate-600">
                    <span className="tabular-nums font-medium">{cls.studentCount} Students</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums font-medium">
                      {cls.subjectIds.length} Subjects
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums font-medium">{clsFiles.length} Files</span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openUploadCenter('folder', { classId: cls.id })}
                  >
                    Upload
                  </Button>
                  <Button size="sm" onClick={() => openFacultyClass(cls.id)}>
                    Manage Class
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Class Management Workspace View
  const classSubjects = subjects.filter((s) => activeClass.subjectIds.includes(s.id));
  const classFiles = files.filter((f) => f.classId === activeClass.id);
  const classAnnouncements = announcements.filter((a) => a.classId === activeClass.id);
  const facultyFolders = FOLDER_DEFINITIONS.filter((f) => !f.studentOnly);

  const getFolderLabel = (key: FolderKey, defaultLabel: string) =>
    folderAliases[`${activeClass.id}:${key}`] ?? defaultLabel;

  // Inside a Selected Folder
  if (selectedFolderKey) {
    const folderDef = FOLDER_DEFINITIONS.find((f) => f.key === selectedFolderKey)!;
    const displayFolderName = getFolderLabel(selectedFolderKey, folderDef.label);
    const subfolders = customFolders.filter(
      (cf) => cf.classId === activeClass.id && cf.parentFolderKey === selectedFolderKey
    );

    const filteredFiles = classFiles.filter((f) => {
      if (f.folderKey !== selectedFolderKey) return false;
      if (subjectFilter !== 'all' && f.subjectId !== subjectFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          f.fileName.toLowerCase().includes(q) ||
          f.title.toLowerCase().includes(q) ||
          f.unit.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return (
      <div className="space-y-6">
        {/* Folder Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setSelectedFolderKey(null)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to {activeClass.name} folders
            </button>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {displayFolderName}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setRenameTarget({
                    id: `${activeClass.id}:${selectedFolderKey}`,
                    currentName: displayFolderName,
                    isCustom: false,
                  });
                  setRenameValue(displayFolderName);
                }}
                aria-label="Rename folder"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              {activeClass.name} · {filteredFiles.length} files
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="outline" size="sm" onClick={() => setNewSubfolderOpen(true)}>
              <FolderPlus className="h-4 w-4" />
              New Subfolder
            </Button>
            <Button
              size="sm"
              onClick={() =>
                openUploadCenter('folder', {
                  classId: activeClass.id,
                  folderKey: selectedFolderKey,
                  contentType: folderKeyToContentType(selectedFolderKey),
                })
              }
            >
              <Upload className="h-4 w-4" />
              Upload File
            </Button>
          </div>
        </div>

        {/* Search & Subject Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search in ${displayFolderName}...`}
              className="pl-10"
            />
          </div>
          <Select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="sm:w-60"
          >
            <option value="all">All Subjects</option>
            {classSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.shortName}
              </option>
            ))}
          </Select>
        </div>

        {/* Custom Subfolders Row */}
        {subfolders.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-slate-500">Subfolders</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {subfolders.map((sf) => (
                <div
                  key={sf.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Folder className="h-5 w-5 text-indigo-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{sf.name}</p>
                      <p className="text-xs text-slate-500">Created {sf.createdAt}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRenameTarget({ id: sf.id, currentName: sf.name, isCustom: true });
                      setRenameValue(sf.name);
                    }}
                    aria-label={`Rename ${sf.name}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* File List or Empty State */}
        {filteredFiles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center">
            <div className="mx-auto h-11 w-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">
              No files in {displayFolderName} yet
            </h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              Upload course PDFs, slides, or handouts here so CSE Year 2 students can access them
              directly or via ClassHub AI.
            </p>
            <Button
              size="sm"
              className="mt-4"
              onClick={() =>
                openUploadCenter('folder', {
                  classId: activeClass.id,
                  folderKey: selectedFolderKey,
                  contentType: folderKeyToContentType(selectedFolderKey),
                })
              }
            >
              <Upload className="h-4 w-4" />
              Upload First File
            </Button>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="divide-y divide-slate-100">
              {filteredFiles.map((file) => {
                const sub = getSubjectById(file.subjectId);
                return (
                  <div
                    key={file.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <FormatTag format={file.format} />
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {file.fileName}
                        </p>
                      </div>
                      <p className="text-xs text-slate-500">
                        {sub?.shortName} · {file.unit} · {file.size} · Uploaded {file.uploadedAt} by{' '}
                        {file.uploadedBy}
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
                            title: 'Download started',
                            description: `${file.fileName} (${file.size})`,
                            variant: 'success',
                          })
                        }
                      >
                        <Download className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Delete ${file.fileName}`}
                        onClick={() => setFileToDelete(file.id)}
                        className="text-slate-400 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Create Subfolder Dialog */}
        <Dialog
          open={newSubfolderOpen}
          onClose={() => setNewSubfolderOpen(false)}
          title="Create Subfolder"
          description={`Add a new subfolder inside ${displayFolderName}.`}
          maxWidthClass="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newSubfolderName.trim()) return;
              createSubfolder(activeClass.id, selectedFolderKey, newSubfolderName);
              setNewSubfolderName('');
              setNewSubfolderOpen(false);
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Subfolder Name</label>
              <Input
                autoFocus
                value={newSubfolderName}
                onChange={(e) => setNewSubfolderName(e.target.value)}
                placeholder="e.g., Unit 4 Worked Problems"
              />
            </div>
            <div className="flex justify-end gap-2.5">
              <Button type="button" variant="outline" onClick={() => setNewSubfolderOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!newSubfolderName.trim()}>
                Create Folder
              </Button>
            </div>
          </form>
        </Dialog>

        {/* Rename Folder Dialog */}
        <Dialog
          open={!!renameTarget}
          onClose={() => setRenameTarget(null)}
          title="Rename Folder"
          maxWidthClass="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!renameTarget || !renameValue.trim()) return;
              renameFolderDisplay(renameTarget.id, renameValue, renameTarget.isCustom);
              setRenameTarget(null);
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">New Folder Name</label>
              <Input
                autoFocus
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2.5">
              <Button type="button" variant="outline" onClick={() => setRenameTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!renameValue.trim()}>
                Save Name
              </Button>
            </div>
          </form>
        </Dialog>

        {/* Delete File Confirmation */}
        <ConfirmDialog
          open={!!fileToDelete}
          onClose={() => setFileToDelete(null)}
          onConfirm={() => {
            if (fileToDelete) deleteFile(fileToDelete);
          }}
          title="Delete file permanently?"
          description="Students will no longer be able to download or query this file in ClassHub AI."
          confirmLabel="Delete File"
          destructive
        />
      </div>
    );
  }

  // Class Overview with Folder Cards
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
            All Classes
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{activeClass.name}</h1>
          <p className="text-sm text-slate-600">
            {activeClass.department} · Semester {activeClass.semester} · Advisor:{' '}
            {activeClass.classAdvisor}
          </p>
        </div>

        <Button onClick={() => openUploadCenter('folder', { classId: activeClass.id })}>
          <Upload className="h-4 w-4" />
          Upload New File
        </Button>
      </div>

      {/* Class Summary Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Users className="h-3.5 w-3.5" />
            Students Enrolled
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {activeClass.studentCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <BookOpen className="h-3.5 w-3.5" />
            Active Subjects
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {classSubjects.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Megaphone className="h-3.5 w-3.5" />
            Announcements
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {classAnnouncements.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <FileText className="h-3.5 w-3.5" />
            Total Uploads
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {classFiles.length}
          </p>
        </div>
      </div>

      {/* Folder Cards Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Class Folders</h2>
          <span className="text-xs text-slate-500">Click any folder to browse or upload</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {facultyFolders.map((folder) => {
            const count = classFiles.filter((f) => f.folderKey === folder.key).length;
            const label = getFolderLabel(folder.key, folder.label);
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
                <h3 className="mt-4 text-sm font-semibold text-slate-900 group-hover:text-indigo-950">
                  {label}
                </h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">{folder.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Uploads in this Class */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Recent Uploads in {activeClass.name}</h2>
          <span className="text-xs text-slate-500 tabular-nums">{classFiles.length} total</span>
        </div>
        {classFiles.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No files uploaded to this class yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {classFiles.slice(0, 5).map((file) => (
              <div
                key={file.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <FormatTag format={file.format} />
                    <p className="text-sm font-medium text-slate-900 truncate">{file.fileName}</p>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {getSubjectById(file.subjectId)?.shortName} · {file.unit} · {file.uploadedAt}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => openDocumentPreview(file.id)}>
                  Preview
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
