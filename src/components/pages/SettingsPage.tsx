import React, { useState } from 'react';
import { useClassHub } from '@/src/context/ClassHubContext';
import { FACULTY_PROFILE, STUDENT_PROFILE } from '@/src/data/mockData';
import { Avatar } from '@/src/components/ui/avatar';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

export function SettingsPage() {
  const { role, setRole, addToast } = useClassHub();

  const [prefs, setPrefs] = useState({
    instantUploads: true,
    deadlineReminders: true,
    urgentInstructions: true,
    tamilTranslations: true,
  });

  const profile = role === 'faculty' ? FACULTY_PROFILE : STUDENT_PROFILE;

  const togglePref = (key: keyof typeof prefs) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your active portal view, academic profile details, and alert preferences.
        </p>
      </div>

      {/* Role Switcher Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Portal Experience Switcher</h2>
          <p className="mt-1 text-xs text-slate-500">
            Preview both the Faculty Portal and Student Portal instantaneously without signing out.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('faculty')}
            className={cn(
              'rounded-xl border p-4 text-left transition-colors cursor-pointer',
              role === 'faculty'
                ? 'border-indigo-600 bg-indigo-50/40'
                : 'border-slate-200 hover:border-slate-300'
            )}
          >
            <p className="text-sm font-semibold text-slate-900">Faculty Portal</p>
            <p className="mt-1 text-xs text-slate-500">
              Manage classes, folders, Upload Center, and AI Upload Assistant.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setRole('student')}
            className={cn(
              'rounded-xl border p-4 text-left transition-colors cursor-pointer',
              role === 'student'
                ? 'border-indigo-600 bg-indigo-50/40'
                : 'border-slate-200 hover:border-slate-300'
            )}
          >
            <p className="text-sm font-semibold text-slate-900">Student Portal</p>
            <p className="mt-1 text-xs text-slate-500">
              Browse subject folders, track deadlines, and chat with ClassHub AI.
            </p>
          </button>
        </div>
      </section>

      {/* Profile Overview */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Academic Profile</h2>
        <div className="flex items-center gap-4">
          <Avatar
            src={profile.avatar}
            alt={profile.name}
            fallback={profile.initials}
            size="lg"
          />
          <div>
            <p className="text-base font-semibold text-slate-900">{profile.name}</p>
            <p className="text-xs text-slate-500">{profile.email}</p>
            <p className="mt-0.5 text-xs text-slate-600">
              {role === 'faculty'
                ? `${FACULTY_PROFILE.title} · ${FACULTY_PROFILE.office}`
                : `${STUDENT_PROFILE.department} · Year ${STUDENT_PROFILE.year} · Section ${STUDENT_PROFILE.section} · ${STUDENT_PROFILE.semester}`}
            </p>
          </div>
        </div>
      </section>

      {/* Preferences */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Notification & AI Preferences</h2>
        <div className="divide-y divide-slate-100">
          {[
            {
              key: 'instantUploads' as const,
              title: 'New material upload alerts',
              desc: 'Receive instant notifications when notes or lab manuals are added.',
            },
            {
              key: 'deadlineReminders' as const,
              title: 'Assignment deadline reminders',
              desc: 'Highlight upcoming due dates 24 hours before submission closes.',
            },
            {
              key: 'urgentInstructions' as const,
              title: 'Urgent lab & class instructions',
              desc: 'Prioritize urgent faculty messages at the top of the overview feed.',
            },
            {
              key: 'tamilTranslations' as const,
              title: 'Enable bilingual AI explanations (English & Tamil)',
              desc: 'Allow ClassHub AI to explain complex instructions in Tamil upon request.',
            },
          ].map((item) => (
            <div
              key={item.key}
              className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs[item.key]}
                onClick={() => togglePref(item.key)}
                className={cn(
                  'relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer',
                  prefs[item.key] ? 'bg-indigo-600' : 'bg-slate-200'
                )}
              >
                <span
                  className={cn(
                    'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform mt-0.5',
                    prefs[item.key] ? 'translate-x-5.5' : 'translate-x-0.5'
                  )}
                />
              </button>
            </div>
          ))}
        </div>

        <div className="pt-3 flex justify-end">
          <Button
            size="sm"
            onClick={() =>
              addToast({
                title: 'Preferences saved',
                description: 'Your ClassHub AI settings have been updated.',
                variant: 'success',
              })
            }
          >
            Save Preferences
          </Button>
        </div>
      </section>
    </div>
  );
}
