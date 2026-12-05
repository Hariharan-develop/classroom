import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function formatRelativeCountdown(dueDateStr: string): {
  label: string;
  urgency: 'overdue' | 'urgent' | 'soon' | 'normal';
} {
  // Reference "today" in app is Nov 28, 2026
  const now = new Date('2026-11-28T09:00:00');
  const due = new Date(dueDateStr);
  const diffMs = due.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { label: `${Math.abs(diffDays)}d overdue`, urgency: 'overdue' };
  }
  if (diffDays === 0) {
    return { label: 'Due today', urgency: 'urgent' };
  }
  if (diffDays === 1) {
    return { label: 'Due tomorrow', urgency: 'urgent' };
  }
  if (diffDays <= 3) {
    return { label: `${diffDays} days left`, urgency: 'soon' };
  }
  return { label: `${diffDays} days left`, urgency: 'normal' };
}
