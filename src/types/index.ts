export type UserRole = 'faculty' | 'student';

export type NavSection =
  | 'overview'
  | 'classes'
  | 'instructions'
  | 'ai-assistant'
  | 'notifications'
  | 'settings';

export type ContentType =
  | 'Notes'
  | 'Assignment'
  | 'Lab Manual'
  | 'Instruction'
  | 'Announcement'
  | 'PPT / Study Material'
  | 'Previous Question Papers';

export type FolderKey =
  | 'notes'
  | 'assignments'
  | 'lab-manuals'
  | 'instructions'
  | 'announcements'
  | 'ppt'
  | 'question-papers';

export type FileFormat = 'PDF' | 'DOC' | 'PPT' | 'ZIP';

export type PriorityLevel = 'Urgent' | 'Important' | 'Normal';

export type AssignmentStatus = 'Pending' | 'Completed' | 'Overdue';

export type InstructionCategory =
  | 'Important'
  | 'Lab Instructions'
  | 'Assignments'
  | 'Class Announcements';

export interface ClassGroup {
  id: string;
  name: string;
  department: string;
  year: number;
  section: string;
  semester: number;
  studentCount: number;
  subjectIds: string[];
  classAdvisor: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  shortName: string;
  facultyName: string;
  facultyAvatar: string;
  department: string;
  credits: number;
  classIds: string[];
}

export interface CustomFolder {
  id: string;
  classId: string;
  parentFolderKey?: FolderKey;
  name: string;
  createdAt: string;
}

export interface AcademicFile {
  id: string;
  title: string;
  fileName: string;
  format: FileFormat;
  size: string;
  folderKey: FolderKey;
  subfolderId?: string;
  classId: string;
  subjectId: string;
  unit: string;
  uploadedBy: string;
  uploadedAt: string;
  uploadedAtISO: string;
  description: string;
  pageCount: number;
  previewSummary: string[];
}

export interface AssignmentItem {
  id: string;
  title: string;
  subjectId: string;
  classId: string;
  description: string;
  facultyName: string;
  assignedDate: string;
  dueDate: string;
  dueDateISO: string;
  status: AssignmentStatus;
  maxMarks: number;
  attachmentFileId?: string;
  submissionsCount: number;
  totalStudents: number;
}

export interface InstructionItem {
  id: string;
  title: string;
  message: string;
  tamilSummary?: string;
  facultyName: string;
  facultyAvatar: string;
  subjectId: string;
  classId: string;
  date: string;
  dateISO: string;
  priority: PriorityLevel;
  category: InstructionCategory;
  isRead: boolean;
  sourceFileId?: string;
  sourcePage?: number;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  facultyName: string;
  facultyRole: string;
  facultyAvatar: string;
  classId: string;
  subjectId?: string;
  date: string;
  dateISO: string;
  priority: PriorityLevel;
  isPinned: boolean;
  isRead: boolean;
  attachmentFileId?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'material' | 'assignment' | 'instruction' | 'announcement';
  isRead: boolean;
  targetSection: NavSection;
  relatedId?: string;
}

export interface ChatSourceCitation {
  fileId: string;
  fileName: string;
  page: number;
  excerpt: string;
}

export interface StudentChatMessage {
  id: string;
  sender: 'student' | 'ai';
  text: string;
  timestamp: string;
  sources?: ChatSourceCitation[];
  searchedCount?: number;
}

export interface AIUploadInterpretation {
  contentType: ContentType;
  classId: string;
  subjectId: string;
  folderKey: FolderKey;
  folderLabel: string;
  unit: string;
  title: string;
  deadlineISO?: string;
  deadlineLabel?: string;
  priority: PriorityLevel;
  summary: string;
  attachedFileName?: string;
  attachedFileSize?: string;
  attachedFormat?: FileFormat;
}

export interface FacultyChatMessage {
  id: string;
  sender: 'faculty' | 'ai';
  text: string;
  timestamp: string;
  attachment?: {
    name: string;
    size: string;
    format: FileFormat;
  };
  interpretation?: AIUploadInterpretation;
  status?: 'pending' | 'published' | 'cancelled';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'warning' | 'error';
}
