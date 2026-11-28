import React, { useRef } from 'react';
import { Check, Clock, CircleDot } from 'lucide-react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { TimelineStep } from '../types/complaint';

interface ComplaintTimelineProps {
  steps: TimelineStep[];
}

export const ComplaintTimeline: React.FC<ComplaintTimelineProps> = ({ steps }) => {
  const containerRef = useRef<HTMLOListElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 82%', 'end 68%'],
  });

  const smoothScaleY = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });

  const completedCount = steps.filter((s) => s.completed).length;
  const maxRatio = steps.length > 1 ? Math.max(0.15, (completedCount - 1) / (steps.length - 1)) : 1;

  return (
    <ol
      ref={containerRef}
      className="relative space-y-7 pl-1"
      aria-label="Complaint progress timeline"
    >
      {/* Static stone background track */}
      <span
        aria-hidden="true"
        className="absolute left-[19px] top-4 bottom-8 w-[2px] bg-[#E5E2DC] rounded-full"
      />

      {/* Scroll-linked dynamic terracotta/sage progress line */}
      <motion.span
        aria-hidden="true"
        style={{
          scaleY: smoothScaleY,
          height: `${Math.round(maxRatio * 100)}%`,
        }}
        className="absolute left-[19px] top-4 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#15803D] via-[#C2410C] to-[#C2410C]"
      />

      {steps.map((step, index) => {
        const isCurrent = Boolean(step.current);
        const isDone = step.completed && !isCurrent;

        return (
          <motion.li
            key={step.stage}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.35, delay: index * 0.06, ease: 'easeOut' }}
            className="relative flex gap-4 sm:gap-5"
          >
            {/* Status Node with Active Radar Breathing Ring */}
            <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center">
              {isCurrent && (
                <>
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.75, 1], opacity: [0.55, 0, 0.55] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-0 rounded-full bg-[#C2410C]/30"
                  />
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.4, 1], opacity: [0.65, 0.15, 0.65] }}
                    transition={{
                      duration: 2.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: 0.35,
                    }}
                    className="absolute inset-0 rounded-full border border-[#C2410C]/50"
                  />
                </>
              )}

              <div
                className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors ${
                  isCurrent
                    ? 'border-[#C2410C] bg-[#C2410C] text-white shadow-sm'
                    : isDone
                    ? 'border-[#15803D] bg-[#15803D] text-white'
                    : 'border-[#E5E2DC] bg-[#FFFFFF] text-[#78716C]'
                }`}
              >
                {isCurrent ? (
                  <CircleDot className="h-4 w-4" aria-hidden="true" />
                ) : isDone ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Clock className="h-4 w-4" aria-hidden="true" />
                )}
              </div>
            </div>

            {/* Stage Content */}
            <div className="flex-1 pt-0.5 pb-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4
                  className={`text-sm sm:text-base font-bold ${
                    step.completed || isCurrent ? 'text-[#1C1917]' : 'text-[#78716C]'
                  }`}
                >
                  <span className="tabular-mono text-xs text-[#78716C] mr-1.5">
                    0{index + 1}
                  </span>
                  {step.stage}
                  {isCurrent && (
                    <span className="ml-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#B45309] border border-[#FDE68A]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C] animate-pulse" />
                      Current Stage
                    </span>
                  )}
                </h4>

                <span className="tabular-mono text-xs font-medium text-[#334155] bg-[#F1F5F9] border border-[#CBD5E1]/70 px-2.5 py-0.5 rounded-md">
                  {step.timestamp}
                </span>
              </div>

              <p
                className={`mt-1.5 text-sm leading-relaxed ${
                  step.completed || isCurrent ? 'text-[#57534E]' : 'text-[#78716C]'
                }`}
              >
                {step.description}
              </p>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
};
