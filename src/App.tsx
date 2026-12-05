/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ClassHubProvider, useClassHub } from '@/src/context/ClassHubContext';
import { AppShell } from '@/src/components/layout/AppShell';
import { FacultyDashboard } from '@/src/components/faculty/FacultyDashboard';
import { FacultyClassWorkspace } from '@/src/components/faculty/FacultyClassWorkspace';
import { FacultyUploadCenter } from '@/src/components/faculty/FacultyUploadCenter';
import { StudentDashboard } from '@/src/components/student/StudentDashboard';
import { StudentSubjectWorkspace } from '@/src/components/student/StudentSubjectWorkspace';
import { StudentAIAssistant } from '@/src/components/student/StudentAIAssistant';
import { InstructionsPage } from '@/src/components/pages/InstructionsPage';
import { NotificationsPage } from '@/src/components/pages/NotificationsPage';
import { SettingsPage } from '@/src/components/pages/SettingsPage';
import { Dialog } from '@/src/components/ui/dialog';
import { DocumentPreviewModal } from '@/src/components/shared/DocumentPreviewModal';
import { ToastViewport } from '@/src/components/shared/ToastViewport';

function ClassHubRouter() {
  const {
    role,
    activeSection,
    uploadModalOpen,
    uploadInitialTab,
    uploadPreselect,
    closeUploadCenter,
  } = useClassHub();

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return role === 'faculty' ? <FacultyDashboard /> : <StudentDashboard />;
      case 'classes':
        return role === 'faculty' ? <FacultyClassWorkspace /> : <StudentSubjectWorkspace />;
      case 'instructions':
        return <InstructionsPage />;
      case 'ai-assistant':
        return role === 'faculty' ? (
          <FacultyUploadCenter initialTab="ai" embedded />
        ) : (
          <StudentAIAssistant />
        );
      case 'notifications':
        return <NotificationsPage />;
      case 'settings':
        return <SettingsPage />;
    }
  };

  return (
    <>
      <AppShell>{renderSection()}</AppShell>

      {/* Faculty Upload Center Modal */}
      <Dialog
        open={uploadModalOpen}
        onClose={closeUploadCenter}
        title="Faculty Upload Center"
        description="Publish notes, assignments, lab manuals, instructions, or announcements to your classes."
        maxWidthClass="max-w-4xl"
      >
        <FacultyUploadCenter
          initialTab={uploadInitialTab}
          preselect={uploadPreselect}
          onSuccessClose={closeUploadCenter}
        />
      </Dialog>

      {/* Shared Document Preview Modal */}
      <DocumentPreviewModal />

      {/* Toast Notifications */}
      <ToastViewport />
    </>
  );
}

export default function App() {
  return (
    <ClassHubProvider>
      <ClassHubRouter />
    </ClassHubProvider>
  );
}
