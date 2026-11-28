import React from 'react';
import { AlertCircle, AlertTriangle, Info, MinusCircle } from 'lucide-react';
import { ComplaintPriority } from '../types/complaint';

interface PriorityBadgeProps {
  priority: ComplaintPriority;
}

const PRIORITY_MAP: Record<
  ComplaintPriority,
  { classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Critical: {
    classes: 'bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]',
    icon: AlertCircle,
  },
  High: {
    classes: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
    icon: AlertTriangle,
  },
  Normal: {
    classes: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
    icon: Info,
  },
  Low: {
    classes: 'bg-[#F5F5F4] text-[#57534E] border-[#E5E2DC]',
    icon: MinusCircle,
  },
};

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority }) => {
  const { classes, icon: Icon } = PRIORITY_MAP[priority];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${classes}`}
    >
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{priority}</span>
    </span>
  );
};
