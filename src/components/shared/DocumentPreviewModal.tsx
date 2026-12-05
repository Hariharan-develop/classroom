import React, { useState, useEffect } from 'react';
import { Download, FileText, ChevronLeft, ChevronRight, Bookmark } from 'lucide-react';
import { Dialog } from '@/src/components/ui/dialog';
import { Button } from '@/src/components/ui/button';
import { FormatTag } from '@/src/components/shared/PriorityLabel';
import { useClassHub } from '@/src/context/ClassHubContext';

export function DocumentPreviewModal() {
  const {
    previewFile,
    previewHighlightPage,
    closeDocumentPreview,
    getSubjectById,
    getClassById,
    addToast,
  } = useClassHub();

  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (previewFile) {
      setCurrentPage(
        previewHighlightPage && previewHighlightPage <= previewFile.pageCount
          ? previewHighlightPage
          : 1
      );
    }
  }, [previewFile, previewHighlightPage]);

  if (!previewFile) return null;

  const subject = getSubjectById(previewFile.subjectId);
  const cls = getClassById(previewFile.classId);

  const handleDownload = () => {
    addToast({
      title: 'Download started',
      description: `${previewFile.fileName} (${previewFile.size})`,
      variant: 'success',
    });
  };

  return (
    <Dialog
      open={!!previewFile}
      onClose={closeDocumentPreview}
      title={previewFile.fileName}
      description={`${subject?.code ?? ''} ${subject?.name ?? ''} · ${cls?.name ?? ''} · ${previewFile.unit}`}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-5">
        {/* Document Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
            <FormatTag format={previewFile.format} />
            <span className="font-mono tabular-nums">{previewFile.size}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{previewFile.pageCount} pages</span>
            <span aria-hidden="true">·</span>
            <span>Uploaded by {previewFile.uploadedBy}</span>
            <span aria-hidden="true">·</span>
            <span>{previewFile.uploadedAt}</span>
          </div>
          <Button size="sm" onClick={handleDownload}>
            <Download className="h-3.5 w-3.5" />
            Download
          </Button>
        </div>

        {/* Simulated Clean Academic Document Viewport */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 sm:p-7">
          <div className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="font-mono text-xs text-indigo-600 font-medium">
                  {subject?.code} · {previewFile.unit}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">
                  {previewFile.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Department of Computer Science & Engineering · {previewFile.uploadedBy}
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                Page {currentPage} / {previewFile.pageCount}
              </span>
            </div>

            {previewHighlightPage === currentPage && (
              <div className="flex items-start gap-2.5 rounded-lg border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm text-indigo-950">
                <Bookmark className="h-4 w-4 text-indigo-600 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-indigo-900">Referenced by ClassHub AI</p>
                  <p className="mt-0.5 text-xs text-indigo-800/90">
                    Highlighted citation on Page {previewHighlightPage} matching your query.
                  </p>
                </div>
              </div>
            )}

            <p className="text-sm text-slate-700 leading-relaxed">{previewFile.description}</p>

            <div className="space-y-3 pt-2">
              <p className="text-xs font-semibold text-slate-900">Document Section Outline</p>
              <ul className="space-y-2.5">
                {previewFile.previewSummary.map((line, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed"
                  >
                    <FileText className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span>ClassHub AI Academic Repository</span>
              <span className="font-mono tabular-nums">
                Page {currentPage} of {previewFile.pageCount}
              </span>
            </div>
          </div>
        </div>

        {/* Page Controls */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous Page
          </Button>
          <span className="font-mono text-xs text-slate-600 tabular-nums">
            Page {currentPage} of {previewFile.pageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= previewFile.pageCount}
            onClick={() => setCurrentPage((p) => Math.min(previewFile.pageCount, p + 1))}
          >
            Next Page
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
