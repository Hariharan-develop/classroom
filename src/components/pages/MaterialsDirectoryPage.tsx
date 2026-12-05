import React, { useState } from 'react';
import {
  Search,
  Eye,
  Download,
  Upload,
  Trash2,
  FileText,
  FlaskConical,
} from 'lucide-react';
import { useClassHub } from '@/src/context/ClassHubContext';
import { Button } from '@/src/components/ui/button';
import { Input, Select } from '@/src/components/ui/input';
import { FormatTag } from '@/src/components/shared/PriorityLabel';
import { ConfirmDialog } from '@/src/components/shared/ConfirmDialog';

interface MaterialsDirectoryPageProps {
  mode: 'notes' | 'lab-manuals';
}

export function MaterialsDirectoryPage({ mode }: MaterialsDirectoryPageProps) {
  const {
    role,
    files,
    subjects,
    openUploadCenter,
    openDocumentPreview,
    deleteFile,
    getSubjectById,
    getClassById,
    addToast,
  } = useClassHub();

  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [unitFilter, setUnitFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'name'>('newest');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const isNotes = mode === 'notes';
  const targetFolders = isNotes ? ['notes', 'ppt', 'question-papers'] : ['lab-manuals'];

  const filteredFiles = files
    .filter((f) => {
      if (!targetFolders.includes(f.folderKey)) return false;
      if (subjectFilter !== 'all' && f.subjectId !== subjectFilter) return false;
      if (unitFilter !== 'all' && f.unit !== unitFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          f.fileName.toLowerCase().includes(q) ||
          f.title.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) =>
      sortBy === 'name'
        ? a.fileName.localeCompare(b.fileName)
        : b.uploadedAtISO.localeCompare(a.uploadedAtISO)
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {isNotes ? 'Notes & Study Materials' : 'Lab Manuals & Experiments'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isNotes
              ? 'Browse unit-wise lecture notes, slide decks, and previous question papers across your courses.'
              : 'Experiment procedures, wiring checklists, and observation templates for laboratory sessions.'}
          </p>
        </div>

        {role === 'faculty' && (
          <Button
            onClick={() =>
              openUploadCenter('folder', {
                contentType: isNotes ? 'Notes' : 'Lab Manual',
                folderKey: isNotes ? 'notes' : 'lab-manuals',
              })
            }
          >
            <Upload className="h-4 w-4" />
            {isNotes ? 'Upload Notes' : 'Upload Lab Manual'}
          </Button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isNotes ? 'Search notes, units, or topics...' : 'Search experiments or manuals...'}
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-48"
          >
            <option value="all">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.shortName}
              </option>
            ))}
          </Select>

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
          </Select>

          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'name')}
            className="w-40"
          >
            <option value="newest">Sort: Newest</option>
            <option value="name">Sort: Name</option>
          </Select>
        </div>
      </div>

      {/* Results List */}
      {filteredFiles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center">
          <div className="mx-auto h-11 w-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
            {isNotes ? <FileText className="h-5 w-5" /> : <FlaskConical className="h-5 w-5" />}
          </div>
          <h2 className="mt-3 text-sm font-semibold text-slate-900">No matching files found</h2>
          <p className="mt-1 text-xs text-slate-500">
            Adjust your search or filters to view available course documents.
          </p>
          <Button
            size="sm"
            variant="outline"
            className="mt-4"
            onClick={() => {
              setSearchQuery('');
              setSubjectFilter('all');
              setUnitFilter('all');
            }}
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden divide-y divide-slate-100">
          {filteredFiles.map((file) => {
            const sub = getSubjectById(file.subjectId);
            const cls = getClassById(file.classId);

            return (
              <div
                key={file.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <FormatTag format={file.format} />
                    <h2 className="text-sm font-semibold text-slate-900 truncate">
                      {file.fileName}
                    </h2>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-1">{file.description}</p>
                  <p className="text-xs text-slate-500">
                    {sub?.code} {sub?.shortName} · {cls?.name} · {file.unit} ·{' '}
                    <span className="font-mono tabular-nums">{file.size}</span> · {file.uploadedAt}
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
                  {role === 'faculty' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Delete ${file.fileName}`}
                      onClick={() => setDeleteTargetId(file.id)}
                      className="text-slate-400 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) deleteFile(deleteTargetId);
        }}
        title="Delete document?"
        description="This removes the document from all class folders and ClassHub AI search results."
        confirmLabel="Delete"
        destructive
      />
    </div>
  );
}
