import React from 'react';
import {
  CheckCircle2,
  Clock,
  Send,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ComplaintStatus } from '../types/complaint';

interface StatusBadgeProps {
  status: ComplaintStatus;
  size?: 'sm' | 'md';
}

const STATUS_STYLES: Record<
  ComplaintStatus,
  { classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Submitted: {
    classes: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
    icon: Clock,
  },
  'AI Categorized': {
    classes: 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
    icon: Sparkles,
  },
  Forwarded: {
    classes: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
    icon: Send,
  },
  'In Progress': {
    classes: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
    icon: Wrench,
  },
  Resolved: {
    classes: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
    icon: CheckCircle2,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const config = STATUS_STYLES[status];
  const Icon = config.icon;
  const sizeClass =
    size === 'md' ? 'px-3.5 py-1.5 text-sm gap-1.5' : 'px-2.5 py-1 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border whitespace-nowrap ${config.classes} ${sizeClass}`}
    >
      <Icon className={size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};
