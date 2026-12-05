import React, { useState, useEffect, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  FolderOpen,
  Bot,
  Paperclip,
  Send,
  Pencil,
  Calendar,
  Eye,
  X,
  Loader2,
} from 'lucide-react';
import {
  contentTypeToFolderKey,
  UploadPreselect,
  useClassHub,
} from '@/src/context/ClassHubContext';
import {
  AIUploadInterpretation,
  ContentType,
  FacultyChatMessage,
  FileFormat,
  FolderKey,
  PriorityLevel,
} from '@/src/types';
import { FACULTY_AI_TEMPLATES, FOLDER_DEFINITIONS } from '@/src/data/mockData';
import { Button } from '@/src/components/ui/button';
import { Input, Select, Textarea } from '@/src/components/ui/input';
import { FormatTag } from '@/src/components/shared/PriorityLabel';
import { ConfirmDialog } from '@/src/components/shared/ConfirmDialog';
import { cn, formatFileSize } from '@/src/lib/utils';

const CONTENT_TYPES: ContentType[] = [
  'Notes',
  'Assignment',
  'Lab Manual',
  'Instruction',
  'Announcement',
  'PPT / Study Material',
];

const UNITS = ['Unit 1', 'Unit 2', 'Unit 3', 'Unit 4', 'Unit 5', 'All Units'];

function inferFormat(fileName: string): FileFormat {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.ppt') || lower.endsWith('.pptx')) return 'PPT';
  if (lower.endsWith('.doc') || lower.endsWith('.docx')) return 'DOC';
  if (lower.endsWith('.zip')) return 'ZIP';
  return 'PDF';
}

interface FacultyUploadCenterProps {
  initialTab?: 'folder' | 'ai';
  preselect?: UploadPreselect | null;
  onSuccessClose?: () => void;
  embedded?: boolean;
}

export function FacultyUploadCenter({
  initialTab = 'folder',
  preselect,
  onSuccessClose,
  embedded = false,
}: FacultyUploadCenterProps) {
  const { classes, subjects, publishContent, getClassById, getSubjectById, addToast } =
    useClassHub();

  const [activeTab, setActiveTab] = useState<'folder' | 'ai'>(initialTab);

  // Tab 1 — Folder Upload State
  const [classId, setClassId] = useState(preselect?.classId ?? classes[0].id);
  const [subjectId, setSubjectId] = useState(preselect?.subjectId ?? subjects[0].id);
  const [contentType, setContentType] = useState<ContentType>(preselect?.contentType ?? 'Notes');
  const [folderKey, setFolderKey] = useState<FolderKey>(
    preselect?.folderKey ?? contentTypeToFolderKey(preselect?.contentType ?? 'Notes')
  );
  const [unit, setUnit] = useState('Unit 3');
  const [title, setTitle] = useState(preselect?.title ?? '');
  const [description, setDescription] = useState(preselect?.description ?? '');
  const [deadlineISO, setDeadlineISO] = useState(preselect?.deadlineISO ?? '2026-12-05');
  const [priority, setPriority] = useState<PriorityLevel>('Important');

  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    size: string;
    format: FileFormat;
    status: 'uploading' | 'ready';
  } | null>(
    preselect?.fileName
      ? {
          name: preselect.fileName,
          size: preselect.fileSize ?? '1.4 MB',
          format: preselect.fileFormat ?? 'PDF',
          status: 'ready',
        }
      : null
  );
  const [dragActive, setDragActive] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tab 2 — AI Upload Assistant State
  const [aiClassId, setAiClassId] = useState(preselect?.classId ?? classes[0].id);
  const [aiSubjectId, setAiSubjectId] = useState(preselect?.subjectId ?? subjects[1].id);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiAttachment, setAiAttachment] = useState<{
    name: string;
    size: string;
    format: FileFormat;
  } | null>(null);
  const [aiTyping, setAiTyping] = useState(false);
  const [aiMessages, setAiMessages] = useState<FacultyChatMessage[]>([
    {
      id: 'fac-ai-welcome',
      sender: 'ai',
      text: 'Describe what you want to share or attach a document. I will detect the content type, destination folder, unit, and deadline for your review before publishing.',
      timestamp: '09:15 AM',
    },
  ]);

  const aiFileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!preselect) return;
    if (preselect.classId) setClassId(preselect.classId);
    if (preselect.subjectId) setSubjectId(preselect.subjectId);
    if (preselect.contentType) {
      setContentType(preselect.contentType);
      setFolderKey(preselect.folderKey ?? contentTypeToFolderKey(preselect.contentType));
    }
    if (preselect.title) setTitle(preselect.title);
    if (preselect.description) setDescription(preselect.description);
    if (preselect.deadlineISO) setDeadlineISO(preselect.deadlineISO);
  }, [preselect]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, aiTyping]);

  const handleContentTypeChange = (nextType: ContentType) => {
    setContentType(nextType);
    setFolderKey(contentTypeToFolderKey(nextType));
  };

  const attachSimulatedFile = (name: string, size: string) => {
    const format = inferFormat(name);
    setSelectedFile({ name, size, format, status: 'uploading' });
    if (!title.trim()) {
      setTitle(name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    }
    setTimeout(() => {
      setSelectedFile((prev) => (prev ? { ...prev, status: 'ready' } : null));
    }, 450);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      attachSimulatedFile(dropped.name, formatFileSize(dropped.size));
    }
  };

  const handleNativeFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (picked) {
      attachSimulatedFile(picked.name, formatFileSize(picked.size));
    }
    e.target.value = '';
  };

  const handleFolderPublish = () => {
    const finalTitle =
      title.trim() ||
      selectedFile?.name.replace(/\.[^.]+$/, '') ||
      `${getSubjectById(subjectId)?.shortName ?? 'Course'} ${contentType}`;

    publishContent({
      contentType,
      classId,
      subjectId,
      folderKey,
      unit,
      title: finalTitle,
      description:
        description.trim() ||
        `Published ${contentType.toLowerCase()} for ${getClassById(classId)?.name ?? 'students'}.`,
      deadlineISO: contentType === 'Assignment' ? deadlineISO : undefined,
      priority:
        contentType === 'Instruction' || contentType === 'Announcement' ? priority : 'Normal',
      fileName: selectedFile?.name,
      fileSize: selectedFile?.size,
      fileFormat: selectedFile?.format,
    });

    setTitle('');
    setDescription('');
    setSelectedFile(null);
    setShowPreview(false);
    onSuccessClose?.();
  };

  // Mock AI parser for Faculty Assistant
  const parseFacultyPrompt = (
    prompt: string,
    fallbackClassId: string,
    fallbackSubjectId: string,
    attachment: { name: string; size: string; format: FileFormat } | null
  ): AIUploadInterpretation => {
    const lower = prompt.toLowerCase();

    // Detect Subject
    let detectedSubjectId = fallbackSubjectId;
    if (lower.includes('dbms') || lower.includes('database') || lower.includes('bcnf')) {
      detectedSubjectId = 'sub-dbms';
    } else if (lower.includes('iot') || lower.includes('experiment') || lower.includes('lab')) {
      detectedSubjectId = 'sub-iot';
    } else if (lower.includes('ml') || lower.includes('machine learning') || lower.includes('svm')) {
      detectedSubjectId = 'sub-ml';
    } else if (lower.includes('business') || lower.includes('analytics')) {
      detectedSubjectId = 'sub-ba';
    }

    // Detect Class
    let detectedClassId = fallbackClassId;
    if (lower.includes('year 3') || lower.includes('3rd year')) {
      detectedClassId = 'cls-cse3a';
    } else if (lower.includes('section b') || lower.includes('sec b')) {
      detectedClassId = 'cls-cse2b';
    } else if (lower.includes('year 2') || lower.includes('section a')) {
      detectedClassId = 'cls-cse2a';
    }

    // Detect Unit
    const unitMatch = prompt.match(/unit\s*(\d)/i);
    const detectedUnit = unitMatch ? `Unit ${unitMatch[1]}` : 'Unit 3';

    // Detect Content Type
    let detectedType: ContentType = 'Notes';
    let detectedFolderKey: FolderKey = 'notes';
    let detectedPriority: PriorityLevel = 'Normal';
    let detectedDeadlineISO: string | undefined;
    let detectedDeadlineLabel: string | undefined;

    if (lower.includes('assignment') || lower.includes('deadline')) {
      detectedType = 'Assignment';
      detectedFolderKey = 'assignments';
      detectedPriority = 'Important';
      detectedDeadlineISO = '2026-12-05';
      detectedDeadlineLabel = lower.includes('december 5') || lower.includes('dec 5')
        ? 'Dec 05, 2026'
        : 'Dec 07, 2026';
    } else if (lower.includes('manual')) {
      detectedType = 'Lab Manual';
      detectedFolderKey = 'lab-manuals';
      detectedPriority = 'Important';
    } else if (
      lower.includes('tomorrow') ||
      lower.includes('bring') ||
      lower.includes('must') ||
      lower.includes('instruction') ||
      lower.includes('complete experiment')
    ) {
      detectedType = 'Instruction';
      detectedFolderKey = 'instructions';
      detectedPriority = 'Urgent';
    } else if (lower.includes('announce') || lower.includes('schedule') || lower.includes('exam')) {
      detectedType = 'Announcement';
      detectedFolderKey = 'announcements';
      detectedPriority = 'Important';
    } else if (lower.includes('ppt') || lower.includes('slides')) {
      detectedType = 'PPT / Study Material';
      detectedFolderKey = 'ppt';
    }

    const sub = getSubjectById(detectedSubjectId);
    const folderDef = FOLDER_DEFINITIONS.find((f) => f.key === detectedFolderKey);

    let detectedTitle = '';
    if (detectedType === 'Instruction') {
      detectedTitle = lower.includes('experiment 5')
        ? `${sub?.shortName ?? 'Lab'} — Experiment 5 & Record Preparation`
        : `${sub?.shortName ?? 'Class'} Faculty Instruction`;
    } else if (detectedType === 'Assignment') {
      detectedTitle = attachment
        ? attachment.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ')
        : `${sub?.shortName ?? 'Course'} New Assignment`;
    } else {
      detectedTitle = attachment
        ? attachment.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ')
        : `${sub?.shortName ?? 'Course'} ${detectedUnit} ${detectedType}`;
    }

    return {
      contentType: detectedType,
      classId: detectedClassId,
      subjectId: detectedSubjectId,
      folderKey: detectedFolderKey,
      folderLabel: `${sub?.shortName ?? 'Subject'} / ${folderDef?.label ?? 'Notes'}${
        detectedType === 'Notes' ? ` / ${detectedUnit}` : ''
      }`,
      unit: detectedUnit,
      title: detectedTitle,
      deadlineISO: detectedDeadlineISO,
      deadlineLabel: detectedDeadlineLabel,
      priority: detectedPriority,
      summary: prompt.trim(),
      attachedFileName: attachment?.name,
      attachedFileSize: attachment?.size,
      attachedFormat: attachment?.format,
    };
  };

  const sendFacultyAiMessage = (
    overridePrompt?: string,
    overrideAttachment?: { name: string; size: string; format: FileFormat } | null,
    overrideClassId?: string,
    overrideSubjectId?: string
  ) => {
    const promptText = (overridePrompt ?? aiPrompt).trim();
    const attachmentToUse = overrideAttachment !== undefined ? overrideAttachment : aiAttachment;
    if (!promptText && !attachmentToUse) return;

    const effectivePrompt =
      promptText || `Upload ${attachmentToUse?.name} to the selected subject folder.`;

    const userMsg: FacultyChatMessage = {
      id: `fmsg-${Date.now()}`,
      sender: 'faculty',
      text: effectivePrompt,
      timestamp: 'Just now',
      attachment: attachmentToUse ?? undefined,
    };

    setAiMessages((prev) => [...prev, userMsg]);
    setAiPrompt('');
    setAiAttachment(null);
    setAiTyping(true);

    const targetCls = overrideClassId ?? aiClassId;
    const targetSub = overrideSubjectId ?? aiSubjectId;

    setTimeout(() => {
      const interpretation = parseFacultyPrompt(
        effectivePrompt,
        targetCls,
        targetSub,
        attachmentToUse ?? null
      );

      const aiReply: FacultyChatMessage = {
        id: `fmsg-ai-${Date.now()}`,
        sender: 'ai',
        text: `I analyzed your request and prepared a structured ${interpretation.contentType.toLowerCase()} entry. Review the destination details below before publishing.`,
        timestamp: 'Just now',
        interpretation,
        status: 'pending',
      };
      setAiTyping(false);
      setAiMessages((prev) => [...prev, aiReply]);
    }, 650);
  };

  const handleConfirmInterpretation = (msgId: string, interp: AIUploadInterpretation) => {
    publishContent({
      contentType: interp.contentType,
      classId: interp.classId,
      subjectId: interp.subjectId,
      folderKey: interp.folderKey,
      unit: interp.unit,
      title: interp.title,
      description: interp.summary,
      deadlineISO: interp.deadlineISO,
      priority: interp.priority,
      fileName: interp.attachedFileName,
      fileSize: interp.attachedFileSize,
      fileFormat: interp.attachedFormat,
    });

    setAiMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, status: 'published' } : m))
    );
  };

  const handleEditInterpretation = (interp: AIUploadInterpretation) => {
    setClassId(interp.classId);
    setSubjectId(interp.subjectId);
    setContentType(interp.contentType);
    setFolderKey(interp.folderKey);
    setUnit(interp.unit);
    setTitle(interp.title);
    setDescription(interp.summary);
    if (interp.deadlineISO) setDeadlineISO(interp.deadlineISO);
    setPriority(interp.priority);
    if (interp.attachedFileName) {
      setSelectedFile({
        name: interp.attachedFileName,
        size: interp.attachedFileSize ?? '1.2 MB',
        format: interp.attachedFormat ?? 'PDF',
        status: 'ready',
      });
    }
    setActiveTab('folder');
    addToast({
      title: 'Loaded into Folder Upload',
      description: 'Fine-tune any field and publish when ready.',
      variant: 'info',
    });
  };

  const handleCancelInterpretation = (msgId: string) => {
    setAiMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, status: 'cancelled' } : m))
    );
  };

  return (
    <div className={cn('space-y-6', embedded && 'max-w-5xl')}>
      {/* Header when rendered as full page */}
      {embedded && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Faculty Upload Center
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Publish materials directly into class folders or let the AI Upload Assistant route
              your instructions automatically.
            </p>
          </div>
        </div>
      )}

      {/* Segmented Tab Control */}
      <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 border border-slate-200/70">
        <button
          type="button"
          onClick={() => setActiveTab('folder')}
          className={cn(
            'inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap',
            activeTab === 'folder'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          )}
        >
          <FolderOpen className="h-4 w-4 text-indigo-600" />
          Folder Upload
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('ai')}
          className={cn(
            'inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap',
            activeTab === 'ai'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          )}
        >
          <Bot className="h-4 w-4 text-indigo-600" />
          AI Upload Assistant
        </button>
      </div>

      {/* TAB 1 — FOLDER UPLOAD */}
      {activeTab === 'folder' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Target Class</label>
              <Select value={classId} onChange={(e) => setClassId(e.target.value)}>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Subject</label>
              <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Content Type</label>
              <Select
                value={contentType}
                onChange={(e) => handleContentTypeChange(e.target.value as ContentType)}
              >
                {CONTENT_TYPES.map((ct) => (
                  <option key={ct} value={ct}>
                    {ct}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Destination Folder</label>
              <Select
                value={folderKey}
                onChange={(e) => setFolderKey(e.target.value as FolderKey)}
              >
                {FOLDER_DEFINITIONS.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {/* Drag-and-Drop File Upload Area */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700">
                Attach Document (PDF, DOC, PPT)
              </label>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Quick attach sample:</span>
                <button
                  type="button"
                  onClick={() => attachSimulatedFile('DBMS_Unit3_Notes_Rev2.pdf', '2.1 MB')}
                  className="font-medium text-indigo-600 hover:underline cursor-pointer"
                >
                  Sample PDF
                </button>
                <span className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={() => attachSimulatedFile('ML_Regression_Slides.ppt', '4.3 MB')}
                  className="font-medium text-indigo-600 hover:underline cursor-pointer"
                >
                  Sample PPT
                </button>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.zip"
              className="hidden"
              onChange={handleNativeFilePick}
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleFileDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                'rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors cursor-pointer',
                dragActive
                  ? 'border-indigo-500 bg-indigo-50/50'
                  : 'border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-slate-50'
              )}
            >
              <div className="mx-auto h-11 w-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-indigo-600">
                <UploadCloud className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-900">
                Drag and drop your file here, or click to browse
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Supports PDF, DOCX, PPTX up to 25 MB · Automatically indexed for ClassHub AI
              </p>
            </div>

            {/* File Preview Card */}
            {selectedFile && (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <FileText className="h-5 w-5 text-indigo-600" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {selectedFile.name}
                      </p>
                      <FormatTag format={selectedFile.format} />
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">{selectedFile.size}</span>
                      <span aria-hidden="true">·</span>
                      {selectedFile.status === 'uploading' ? (
                        <span className="inline-flex items-center gap-1 text-indigo-600 font-medium">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Uploading...
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Ready to publish
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  aria-label="Remove file"
                  className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-red-600 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Metadata Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., DBMS Unit 3 — Normalization & BCNF Notes"
              />
            </div>

            {contentType === 'Assignment' ? (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Submission Deadline</label>
                <Input
                  type="date"
                  value={deadlineISO}
                  onChange={(e) => setDeadlineISO(e.target.value)}
                />
              </div>
            ) : contentType === 'Instruction' || contentType === 'Announcement' ? (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Priority Level</label>
                <Select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                >
                  <option value="Normal">Normal</option>
                  <option value="Important">Important</option>
                  <option value="Urgent">Urgent</option>
                </Select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Unit Tag</label>
                <Select value={unit} onChange={(e) => setUnit(e.target.value)}>
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700">Description / Faculty Note</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add instructions, chapter scope, or submission guidelines for students..."
            />
          </div>

          {/* Live Publish Preview Pane */}
          {showPreview && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-indigo-900">Publish Preview</p>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Hide preview
                </button>
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {title.trim() || selectedFile?.name || `Untitled ${contentType}`}
              </p>
              <p className="text-xs text-slate-600">
                {contentType} · {getClassById(classId)?.name} · {getSubjectById(subjectId)?.name} ·{' '}
                Folder: {FOLDER_DEFINITIONS.find((f) => f.key === folderKey)?.label}
                {contentType === 'Assignment' ? ` · Due ${deadlineISO}` : ` · ${unit}`}
              </p>
              {description && (
                <p className="text-xs text-slate-700 leading-relaxed">{description}</p>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowPreview((p) => !p)}
            >
              <Eye className="h-4 w-4" />
              {showPreview ? 'Hide Preview' : 'Preview Before Publishing'}
            </Button>

            <div className="flex items-center gap-2.5">
              {onSuccessClose && (
                <Button type="button" variant="ghost" onClick={onSuccessClose}>
                  Cancel
                </Button>
              )}
              <Button
                type="button"
                disabled={!title.trim() && !selectedFile && !description.trim()}
                onClick={() => setConfirmPublishOpen(true)}
              >
                Publish to Class
              </Button>
            </div>
          </div>

          <ConfirmDialog
            open={confirmPublishOpen}
            onClose={() => setConfirmPublishOpen(false)}
            onConfirm={handleFolderPublish}
            title="Publish to Student Portal?"
            description={`This will publish "${
              title.trim() || selectedFile?.name || contentType
            }" into ${getClassById(classId)?.name} (${
              getSubjectById(subjectId)?.shortName
            }) and notify enrolled students immediately.`}
            confirmLabel="Confirm & Publish"
          />
        </div>
      )}

      {/* TAB 2 — AI UPLOAD ASSISTANT */}
      {activeTab === 'ai' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
          {/* Top Context Selectors */}
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Default Class:</span>
                <Select
                  value={aiClassId}
                  onChange={(e) => setAiClassId(e.target.value)}
                  className="h-8 w-auto text-xs py-1 pr-7"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Subject:</span>
                <Select
                  value={aiSubjectId}
                  onChange={(e) => setAiSubjectId(e.target.value)}
                  className="h-8 w-auto text-xs py-1 pr-7"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.shortName}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <span className="text-xs text-slate-500">AI routes files & messages automatically</span>
          </div>

          {/* Quick Example Prompts */}
          <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">Try an example:</span>
            {FACULTY_AI_TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() =>
                  sendFacultyAiMessage(
                    tpl.prompt,
                    tpl.sampleFile ?? null,
                    tpl.classId,
                    tpl.subjectId
                  )
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/40 transition-colors cursor-pointer"
              >
                {tpl.label}
              </button>
            ))}
          </div>

          {/* Chat Thread */}
          <div className="p-5 space-y-5 min-h-[340px] max-h-[460px] overflow-y-auto bg-slate-50/40">
            {aiMessages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  'flex gap-3',
                  msg.sender === 'faculty' ? 'justify-end' : 'justify-start'
                )}
              >
                {msg.sender === 'ai' && (
                  <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={cn(
                    'max-w-[88%] sm:max-w-[78%] space-y-3',
                    msg.sender === 'faculty' && 'items-end flex flex-col'
                  )}
                >
                  <div
                    className={cn(
                      'rounded-xl px-4 py-3 text-sm leading-relaxed',
                      msg.sender === 'faculty'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-800'
                    )}
                  >
                    <p>{msg.text}</p>

                    {msg.attachment && (
                      <div className="mt-2.5 flex items-center gap-2.5 rounded-lg bg-indigo-700/60 px-3 py-2 text-xs text-white">
                        <FileText className="h-4 w-4 shrink-0" />
                        <span className="truncate font-medium">{msg.attachment.name}</span>
                        <span className="font-mono opacity-80 shrink-0">
                          {msg.attachment.size}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Structured AI Interpretation Preview Card */}
                  {msg.interpretation && (
                    <div className="w-full rounded-xl border border-slate-200 bg-white p-4 space-y-3.5">
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                        <p className="text-xs font-semibold text-slate-900">
                          AI Interpretation Preview
                        </p>
                        {msg.status === 'published' && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Published
                          </span>
                        )}
                        {msg.status === 'cancelled' && (
                          <span className="text-xs font-medium text-slate-400">Cancelled</span>
                        )}
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                        <div>
                          <dt className="text-slate-400">Detected Content Type</dt>
                          <dd className="mt-0.5 font-semibold text-slate-900">
                            {msg.interpretation.contentType}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-400">Detected Class</dt>
                          <dd className="mt-0.5 font-semibold text-slate-900">
                            {getClassById(msg.interpretation.classId)?.name}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-400">Subject</dt>
                          <dd className="mt-0.5 font-semibold text-slate-900">
                            {getSubjectById(msg.interpretation.subjectId)?.name}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-400">Folder Destination</dt>
                          <dd className="mt-0.5 font-mono text-indigo-700 font-medium">
                            {msg.interpretation.folderLabel}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-slate-400">Title</dt>
                          <dd className="mt-0.5 font-semibold text-slate-900">
                            {msg.interpretation.title}
                          </dd>
                        </div>
                        {msg.interpretation.deadlineLabel && (
                          <div className="sm:col-span-2 flex items-center gap-1.5 text-amber-700 font-medium">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>Deadline: {msg.interpretation.deadlineLabel}</span>
                          </div>
                        )}
                        <div className="sm:col-span-2">
                          <dt className="text-slate-400">Message Summary</dt>
                          <dd className="mt-0.5 text-slate-700 leading-relaxed">
                            {msg.interpretation.summary}
                          </dd>
                        </div>
                      </dl>

                      {msg.status === 'pending' && (
                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() =>
                              handleConfirmInterpretation(msg.id, msg.interpretation!)
                            }
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Confirm & Publish
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditInterpretation(msg.interpretation!)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit Details
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleCancelInterpretation(msg.id)}
                          >
                            Cancel
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {aiTyping && (
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-500 flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                  Parsing class, subject, and folder destination...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Composer */}
          <div className="p-4 border-t border-slate-200 bg-white space-y-2.5">
            {aiAttachment && (
              <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700">
                <FileText className="h-3.5 w-3.5 text-indigo-600" />
                <span className="font-medium">{aiAttachment.name}</span>
                <span className="font-mono text-slate-400">{aiAttachment.size}</span>
                <button
                  type="button"
                  onClick={() => setAiAttachment(null)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendFacultyAiMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={aiFileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setAiAttachment({
                      name: f.name,
                      size: formatFileSize(f.size),
                      format: inferFormat(f.name),
                    });
                  }
                  e.target.value = '';
                }}
              />

              <Button
                type="button"
                variant="outline"
                size="icon"
                title="Attach document"
                onClick={() => aiFileInputRef.current?.click()}
              >
                <Paperclip className="h-4 w-4" />
              </Button>

              <Input
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder='e.g., "Upload this PDF into DBMS Unit 3 Notes."'
                className="flex-1"
              />

              <Button type="submit" disabled={aiTyping || (!aiPrompt.trim() && !aiAttachment)}>
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
