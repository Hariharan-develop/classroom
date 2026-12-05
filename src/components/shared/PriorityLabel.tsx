import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
} from 'lucide-react';
import { AssignmentStatus, FileFormat, PriorityLevel } from '@/src/types';
import { cn } from '@/src/lib/utils';

export function PriorityText({
  priority,
  className,
}: {
  priority: PriorityLevel;
  className?: string;
}) {
  if (priority === 'Urgent') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap shrink-0',
          className
        )}
      >
        <AlertCircle className="h-3.5 w-3.5 text-red-600" />
        Urgent
      </span>
    );
  }
  if (priority === 'Important') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap shrink-0',
          className
        )}
      >
        <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
        Important
      </span>
    );
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0',
        className
      )}
    >
      <Info className="h-3.5 w-3.5 text-slate-400" />
      Normal
    </span>
  );
}

export function AssignmentStatusText({
  status,
  className,
}: {
  status: AssignmentStatus;
  className?: string;
}) {
  if (status === 'Completed') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0',
          className
        )}
      >
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
        Completed
      </span>
    );
  }
  if (status === 'Overdue') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap shrink-0',
          className
        )}
      >
        <AlertCircle className="h-3.5 w-3.5 text-red-600" />
        Overdue
      </span>
    );
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap shrink-0',
        className
      )}
    >
      <Clock className="h-3.5 w-3.5 text-amber-600" />
      Pending
    </span>
  );
}

export function FormatTag({ format }: { format: FileFormat }) {
  const colorMap: Record<FileFormat, string> = {
    PDF: 'text-red-700 bg-red-50/80 border-red-200/70',
    DOC: 'text-blue-700 bg-blue-50/80 border-blue-200/70',
    PPT: 'text-amber-700 bg-amber-50/80 border-amber-200/70',
    ZIP: 'text-slate-700 bg-slate-100 border-slate-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight whitespace-nowrap shrink-0',
        colorMap[format]
      )}
    >
      {format}
    </span>
  );
}
