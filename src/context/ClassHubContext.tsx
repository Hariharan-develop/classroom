import React, { createContext, useCallback, useContext, useState } from 'react';
import {
  AcademicFile,
  AnnouncementItem,
  AssignmentItem,
  AssignmentStatus,
  ClassGroup,
  ContentType,
  CustomFolder,
  FileFormat,
  FolderKey,
  InstructionCategory,
  InstructionItem,
  NavSection,
  NotificationItem,
  PriorityLevel,
  Subject,
  ToastMessage,
  UserRole,
} from '@/src/types';
import {
  FACULTY_PROFILE,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ASSIGNMENTS,
  INITIAL_CLASSES,
  INITIAL_CUSTOM_FOLDERS,
  INITIAL_FILES,
  INITIAL_INSTRUCTIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SUBJECTS,
} from '@/src/data/mockData';

export interface PublishPayload {
  contentType: ContentType;
  classId: string;
  subjectId: string;
  folderKey: FolderKey;
  title: string;
  description: string;
  unit?: string;
  deadlineISO?: string;
  priority?: PriorityLevel;
  fileName?: string;
  fileSize?: string;
  fileFormat?: FileFormat;
}

export interface UploadPreselect {
  contentType?: ContentType;
  classId?: string;
  subjectId?: string;
  folderKey?: FolderKey;
  title?: string;
  description?: string;
  deadlineISO?: string;
  fileName?: string;
  fileSize?: string;
  fileFormat?: FileFormat;
}

interface ClassHubContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  activeSection: NavSection;
  navigate: (section: NavSection) => void;

  classes: ClassGroup[];
  subjects: Subject[];
  files: AcademicFile[];
  assignments: AssignmentItem[];
  instructions: InstructionItem[];
  announcements: AnnouncementItem[];
  notifications: NotificationItem[];
  customFolders: CustomFolder[];
  folderAliases: Record<string, string>;

  // Drilldown navigation state
  selectedClassId: string | null;
  selectedSubjectId: string | null;
  selectedFolderKey: FolderKey | null;
  openFacultyClass: (classId: string, folderKey?: FolderKey | null) => void;
  openStudentSubject: (subjectId: string, folderKey?: FolderKey | null) => void;
  setSelectedFolderKey: (folderKey: FolderKey | null) => void;
  clearDrilldown: () => void;

  // Upload center modal state
  uploadModalOpen: boolean;
  uploadInitialTab: 'folder' | 'ai';
  uploadPreselect: UploadPreselect | null;
  openUploadCenter: (tab?: 'folder' | 'ai', preselect?: UploadPreselect) => void;
  closeUploadCenter: () => void;

  // Document preview modal
  previewFile: AcademicFile | null;
  previewHighlightPage: number | null;
  openDocumentPreview: (fileId: string, page?: number) => void;
  closeDocumentPreview: () => void;

  // Mutations
  publishContent: (payload: PublishPayload) => void;
  deleteFile: (fileId: string) => void;
  createSubfolder: (classId: string, parentFolderKey: FolderKey, name: string) => void;
  renameFolderDisplay: (keyOrId: string, newName: string, isCustom?: boolean) => void;
  toggleAssignmentStatus: (assignmentId: string, nextStatus?: AssignmentStatus) => void;
  markInstructionRead: (id: string, isRead?: boolean) => void;
  markAllInstructionsRead: () => void;
  markAnnouncementRead: (id: string) => void;
  togglePinAnnouncement: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Toasts
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Helper lookups
  getClassById: (id: string) => ClassGroup | undefined;
  getSubjectById: (id: string) => Subject | undefined;
  getFileById: (id: string) => AcademicFile | undefined;
}

const ClassHubContext = createContext<ClassHubContextValue | null>(null);

export function contentTypeToFolderKey(ct: ContentType): FolderKey {
  switch (ct) {
    case 'Notes':
      return 'notes';
    case 'Assignment':
      return 'assignments';
    case 'Lab Manual':
      return 'lab-manuals';
    case 'Instruction':
      return 'instructions';
    case 'Announcement':
      return 'announcements';
    case 'PPT / Study Material':
      return 'ppt';
    case 'Previous Question Papers':
      return 'question-papers';
  }
}

export function ClassHubProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>('faculty');
  const [activeSection, setActiveSection] = useState<NavSection>('overview');

  const [classes] = useState<ClassGroup[]>(INITIAL_CLASSES);
  const [subjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [files, setFiles] = useState<AcademicFile[]>(INITIAL_FILES);
  const [assignments, setAssignments] = useState<AssignmentItem[]>(INITIAL_ASSIGNMENTS);
  const [instructions, setInstructions] = useState<InstructionItem[]>(INITIAL_INSTRUCTIONS);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(INITIAL_ANNOUNCEMENTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [customFolders, setCustomFolders] = useState<CustomFolder[]>(INITIAL_CUSTOM_FOLDERS);
  const [folderAliases, setFolderAliases] = useState<Record<string, string>>({});

  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedFolderKey, setSelectedFolderKey] = useState<FolderKey | null>(null);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadInitialTab, setUploadInitialTab] = useState<'folder' | 'ai'>('folder');
  const [uploadPreselect, setUploadPreselect] = useState<UploadPreselect | null>(null);

  const [previewFileId, setPreviewFileId] = useState<string | null>(null);
  const [previewHighlightPage, setPreviewHighlightPage] = useState<number | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const setRole = useCallback(
    (nextRole: UserRole) => {
      setRoleState(nextRole);
      setSelectedClassId(null);
      setSelectedSubjectId(null);
      setSelectedFolderKey(null);
      setActiveSection('overview');
      addToast({
        title: nextRole === 'faculty' ? 'Switched to Faculty Portal' : 'Switched to Student Portal',
        description:
          nextRole === 'faculty'
            ? 'Viewing as Dr. Rajeshwari Subramanian (CSE)'
            : 'Viewing as Ananya Krishnan (CSE Year 2 – Section A)',
        variant: 'info',
      });
    },
    [addToast]
  );

  const navigate = useCallback((section: NavSection) => {
    setActiveSection(section);
    if (section !== 'classes') {
      setSelectedClassId(null);
      setSelectedSubjectId(null);
      setSelectedFolderKey(null);
    }
  }, []);

  const openFacultyClass = useCallback((classId: string, folderKey: FolderKey | null = null) => {
    setActiveSection('classes');
    setSelectedClassId(classId);
    setSelectedFolderKey(folderKey);
  }, []);

  const openStudentSubject = useCallback((subjectId: string, folderKey: FolderKey | null = null) => {
    setActiveSection('classes');
    setSelectedSubjectId(subjectId);
    setSelectedFolderKey(folderKey);
  }, []);

  const clearDrilldown = useCallback(() => {
    setSelectedClassId(null);
    setSelectedSubjectId(null);
    setSelectedFolderKey(null);
  }, []);

  const openUploadCenter = useCallback(
    (tab: 'folder' | 'ai' = 'folder', preselect?: UploadPreselect) => {
      setUploadInitialTab(tab);
      setUploadPreselect(preselect ?? null);
      setUploadModalOpen(true);
    },
    []
  );

  const closeUploadCenter = useCallback(() => {
    setUploadModalOpen(false);
    setUploadPreselect(null);
  }, []);

  const openDocumentPreview = useCallback((fileId: string, page?: number) => {
    setPreviewFileId(fileId);
    setPreviewHighlightPage(page ?? null);
  }, []);

  const closeDocumentPreview = useCallback(() => {
    setPreviewFileId(null);
    setPreviewHighlightPage(null);
  }, []);

  const getClassById = useCallback(
    (id: string) => classes.find((c) => c.id === id),
    [classes]
  );

  const getSubjectById = useCallback(
    (id: string) => subjects.find((s) => s.id === id),
    [subjects]
  );

  const getFileById = useCallback(
    (id: string) => files.find((f) => f.id === id),
    [files]
  );

  const publishContent = useCallback(
    (payload: PublishPayload) => {
      const nowISO = '2026-11-28T09:30:00';
      const nowLabel = 'Just now';
      const cls = classes.find((c) => c.id === payload.classId);
      const sub = subjects.find((s) => s.id === payload.subjectId);
      const createdFileId = payload.fileName ? `file-${Date.now()}` : undefined;

      if (payload.fileName && createdFileId) {
        const newFile: AcademicFile = {
          id: createdFileId,
          title: payload.title,
          fileName: payload.fileName,
          format: payload.fileFormat ?? 'PDF',
          size: payload.fileSize ?? '1.4 MB',
          folderKey: payload.folderKey,
          classId: payload.classId,
          subjectId: payload.subjectId,
          unit: payload.unit || 'Unit 3',
          uploadedBy: FACULTY_PROFILE.name,
          uploadedAt: 'Today, Just now',
          uploadedAtISO: nowISO,
          description: payload.description || 'Uploaded via ClassHub AI Faculty Upload Center.',
          pageCount: 12,
          previewSummary: [
            `Published to ${cls?.name ?? 'Class'} · ${sub?.name ?? 'Subject'}`,
            payload.description || 'Ready for student preview and download.',
            `Indexed for ClassHub AI Student Assistant queries.`,
          ],
        };
        setFiles((prev) => [newFile, ...prev]);
      }

      if (payload.contentType === 'Assignment') {
        const dueISO = payload.deadlineISO ? `${payload.deadlineISO}T23:59:00` : '2026-12-05T23:59:00';
        const formattedDue = new Date(dueISO).toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        });
        const newAssignment: AssignmentItem = {
          id: `asgn-${Date.now()}`,
          title: payload.title,
          subjectId: payload.subjectId,
          classId: payload.classId,
          description:
            payload.description ||
            'Review the attached problem sheet and submit your completed solution before the deadline.',
          facultyName: FACULTY_PROFILE.name,
          assignedDate: 'Nov 28, 2026',
          dueDate: formattedDue,
          dueDateISO: dueISO,
          status: 'Pending',
          maxMarks: 20,
          attachmentFileId: createdFileId,
          submissionsCount: 0,
          totalStudents: cls?.studentCount ?? 64,
        };
        setAssignments((prev) => [newAssignment, ...prev]);
      }

      if (payload.contentType === 'Instruction') {
        const category: InstructionCategory =
          payload.title.toLowerCase().includes('lab') ||
          payload.description.toLowerCase().includes('lab')
            ? 'Lab Instructions'
            : payload.priority === 'Urgent' || payload.priority === 'Important'
              ? 'Important'
              : 'Class Announcements';

        const newInstruction: InstructionItem = {
          id: `instr-${Date.now()}`,
          title: payload.title,
          message: payload.description || payload.title,
          facultyName: FACULTY_PROFILE.name,
          facultyAvatar: FACULTY_PROFILE.avatar,
          subjectId: payload.subjectId,
          classId: payload.classId,
          date: 'Today, Just now',
          dateISO: nowISO,
          priority: payload.priority ?? 'Important',
          category,
          isRead: false,
          sourceFileId: createdFileId,
          sourcePage: createdFileId ? 1 : undefined,
        };
        setInstructions((prev) => [newInstruction, ...prev]);
      }

      if (payload.contentType === 'Announcement') {
        const newAnnouncement: AnnouncementItem = {
          id: `ann-${Date.now()}`,
          title: payload.title,
          message: payload.description || payload.title,
          facultyName: FACULTY_PROFILE.name,
          facultyRole: 'Professor · Computer Science & Engineering',
          facultyAvatar: FACULTY_PROFILE.avatar,
          classId: payload.classId,
          subjectId: payload.subjectId,
          date: 'Today, Just now',
          dateISO: nowISO,
          priority: payload.priority ?? 'Important',
          isPinned: payload.priority === 'Urgent',
          isRead: false,
          attachmentFileId: createdFileId,
        };
        setAnnouncements((prev) => [newAnnouncement, ...prev]);
      }

      const notifType =
        payload.contentType === 'Assignment'
          ? 'assignment'
          : payload.contentType === 'Instruction'
            ? 'instruction'
            : payload.contentType === 'Announcement'
              ? 'announcement'
              : 'material';

      const targetSection: NavSection =
        payload.contentType === 'Instruction' ? 'instructions' : 'classes';

      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: `${payload.contentType} published: ${payload.title}`,
          description: `Added to ${cls?.name ?? 'Class'} · ${sub?.shortName ?? 'Course'}`,
          timestamp: nowLabel,
          type: notifType,
          isRead: false,
          targetSection,
        },
        ...prev,
      ]);

      addToast({
        title: 'Published to ClassHub AI',
        description: `"${payload.title}" is now live for ${cls?.name ?? 'students'}.`,
        variant: 'success',
      });
    },
    [addToast, classes, subjects]
  );

  const deleteFile = useCallback(
    (fileId: string) => {
      const target = files.find((f) => f.id === fileId);
      setFiles((prev) => prev.filter((f) => f.id !== fileId));
      if (previewFileId === fileId) {
        setPreviewFileId(null);
      }
      addToast({
        title: 'File removed',
        description: target ? `${target.fileName} was deleted from the folder.` : 'File deleted.',
        variant: 'info',
      });
    },
    [addToast, files, previewFileId]
  );

  const createSubfolder = useCallback(
    (classId: string, parentFolderKey: FolderKey, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const newFolder: CustomFolder = {
        id: `cf-${Date.now()}`,
        classId,
        parentFolderKey,
        name: trimmed,
        createdAt: 'Today',
      };
      setCustomFolders((prev) => [...prev, newFolder]);
      addToast({
        title: 'Subfolder created',
        description: `Folder "${trimmed}" is ready for uploads.`,
        variant: 'success',
      });
    },
    [addToast]
  );

  const renameFolderDisplay = useCallback(
    (keyOrId: string, newName: string, isCustom = false) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      if (isCustom) {
        setCustomFolders((prev) =>
          prev.map((f) => (f.id === keyOrId ? { ...f, name: trimmed } : f))
        );
      } else {
        setFolderAliases((prev) => ({ ...prev, [keyOrId]: trimmed }));
      }
      addToast({
        title: 'Folder renamed',
        description: `Updated folder name to "${trimmed}".`,
        variant: 'success',
      });
    },
    [addToast]
  );

  const toggleAssignmentStatus = useCallback(
    (assignmentId: string, nextStatus?: AssignmentStatus) => {
      setAssignments((prev) =>
        prev.map((a) => {
          if (a.id !== assignmentId) return a;
          const computed: AssignmentStatus =
            nextStatus ?? (a.status === 'Completed' ? 'Pending' : 'Completed');
          return { ...a, status: computed };
        })
      );
      addToast({
        title: 'Assignment updated',
        description: 'Status has been updated in your tracker.',
        variant: 'success',
      });
    },
    [addToast]
  );

  const markInstructionRead = useCallback((id: string, isRead = true) => {
    setInstructions((prev) => prev.map((i) => (i.id === id ? { ...i, isRead } : i)));
  }, []);

  const markAllInstructionsRead = useCallback(() => {
    setInstructions((prev) => prev.map((i) => ({ ...i, isRead: true })));
    addToast({
      title: 'All instructions marked as read',
      variant: 'info',
    });
  }, [addToast]);

  const markAnnouncementRead = useCallback((id: string) => {
    setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, isRead: true } : a)));
  }, []);

  const togglePinAnnouncement = useCallback(
    (id: string) => {
      setAnnouncements((prev) =>
        prev.map((a) => (a.id === id ? { ...a, isPinned: !a.isPinned } : a))
      );
      addToast({
        title: 'Announcement pin updated',
        variant: 'info',
      });
    },
    [addToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    addToast({
      title: 'Notifications cleared',
      description: 'All notifications marked as read.',
      variant: 'info',
    });
  }, [addToast]);

  const previewFile = previewFileId ? files.find((f) => f.id === previewFileId) ?? null : null;

  return (
    <ClassHubContext.Provider
      value={{
        role,
        setRole,
        activeSection,
        navigate,
        classes,
        subjects,
        files,
        assignments,
        instructions,
        announcements,
        notifications,
        customFolders,
        folderAliases,
        selectedClassId,
        selectedSubjectId,
        selectedFolderKey,
        openFacultyClass,
        openStudentSubject,
        setSelectedFolderKey,
        clearDrilldown,
        uploadModalOpen,
        uploadInitialTab,
        uploadPreselect,
        openUploadCenter,
        closeUploadCenter,
        previewFile,
        previewHighlightPage,
        openDocumentPreview,
        closeDocumentPreview,
        publishContent,
        deleteFile,
        createSubfolder,
        renameFolderDisplay,
        toggleAssignmentStatus,
        markInstructionRead,
        markAllInstructionsRead,
        markAnnouncementRead,
        togglePinAnnouncement,
        markNotificationRead,
        markAllNotificationsRead,
        toasts,
        addToast,
        dismissToast,
        getClassById,
        getSubjectById,
        getFileById,
      }}
    >
      {children}
    </ClassHubContext.Provider>
  );
}

export function useClassHub() {
  const ctx = useContext(ClassHubContext);
  if (!ctx) throw new Error('useClassHub must be used within ClassHubProvider');
  return ctx;
}
