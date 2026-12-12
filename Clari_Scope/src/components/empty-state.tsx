import type { ReactNode } from "react";
import { GlassCard } from "./design-system";

export function EmptyState({
  title,
  description,
  action,
  secondaryAction,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  secondaryAction?: ReactNode;
}) {
  return (
    <GlassCard className="py-12 px-6 text-center mt-6 flex flex-col items-center">
      <svg
        width="88"
        height="72"
        viewBox="0 0 88 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="mb-4 opacity-90"
      >
        <defs>
          <linearGradient
            id="cs-empty-grad"
            x1="0"
            y1="0"
            x2="88"
            y2="72"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        <rect
          x="14"
          y="10"
          width="60"
          height="50"
          rx="12"
          stroke="url(#cs-empty-grad)"
          strokeWidth="2"
          fill="url(#cs-empty-grad)"
          fillOpacity="0.08"
        />
        <path
          d="M28 28H60M28 38H50M28 48H42"
          stroke="url(#cs-empty-grad)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle
          cx="64"
          cy="48"
          r="10"
          fill="url(#cs-empty-grad)"
          fillOpacity="0.2"
          stroke="url(#cs-empty-grad)"
          strokeWidth="2"
        />
        <path
          d="M61 48L63.2 50.2L67.5 45.8"
          stroke="url(#cs-empty-grad)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <h2 className="font-display font-bold text-base text-foreground">{title}</h2>
      <p className="text-xs text-muted-foreground mt-1.5 max-w-md leading-relaxed">{description}</p>
      {(action || secondaryAction) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {action}
          {secondaryAction}
        </div>
      )}
    </GlassCard>
  );
}
