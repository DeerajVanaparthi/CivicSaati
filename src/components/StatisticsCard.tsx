import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatisticsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'terracotta' | 'amber' | 'sage' | 'slate';
  trendLabel?: string;
}

const TONE_MAP = {
  terracotta: 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
  amber: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
  sage: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
  slate: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
};

export const StatisticsCard: React.FC<StatisticsCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'terracotta',
  trendLabel,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 shadow-physical hover:shadow-physical-hover transition-all duration-200">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#57534E]">{title}</p>
          <p className="mt-2 tabular-mono text-3xl font-bold tracking-tight text-[#1C1917]">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
        </div>
        <div
          className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${TONE_MAP[tone]}`}
        >
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>
      {(subtitle || trendLabel) && (
        <div className="mt-3 pt-3 border-t border-[#E5E2DC] flex items-center justify-between gap-2 text-xs">
          {subtitle && <span className="text-[#57534E]">{subtitle}</span>}
          {trendLabel && (
            <span className="font-semibold text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded-md">
              {trendLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
