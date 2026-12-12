import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import { ScanLine } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GradientButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  size?: "sm" | "md" | "lg";
}

export const GradientButton = forwardRef<HTMLButtonElement, GradientButtonProps>(
  ({ className, asChild = false, size = "md", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    const sizeClasses = {
      sm: "h-8 px-3.5 text-xs rounded-xl gap-1.5",
      md: "h-10 px-5 text-sm rounded-xl gap-2",
      lg: "h-11 px-6 text-sm rounded-xl gap-2",
    }[size];

    return (
      <Comp
        ref={ref}
        className={cn(
          "btn-gradient inline-flex items-center justify-center font-semibold text-white shadow-sm whitespace-nowrap shrink-0",
          "transition-all duration-150 ease-out cursor-pointer select-none",
          "hover:-translate-y-[1px] active:translate-y-0",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-50",
          sizeClasses,
          className,
        )}
        {...props}
      />
    );
  },
);
GradientButton.displayName = "GradientButton";

export interface OutlineButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  size?: "sm" | "md" | "lg";
}

export const OutlineButton = forwardRef<HTMLButtonElement, OutlineButtonProps>(
  ({ className, asChild = false, size = "md", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    const sizeClasses = {
      sm: "h-8 px-3.5 text-xs rounded-xl gap-1.5",
      md: "h-10 px-5 text-sm rounded-xl gap-2",
      lg: "h-11 px-6 text-sm rounded-xl gap-2",
    }[size];

    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-medium text-foreground whitespace-nowrap shrink-0",
          "border border-border bg-card/75 backdrop-blur-md shadow-xs",
          "transition-all duration-150 ease-out cursor-pointer select-none",
          "hover:-translate-y-[1px] hover:bg-card hover:border-indigo-500/40 hover:shadow-sm",
          "active:translate-y-0",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-50",
          sizeClasses,
          className,
        )}
        {...props}
      />
    );
  },
);
OutlineButton.displayName = "OutlineButton";

export function GlassCard({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div className={cn("glass-card rounded-2xl", className)} {...props}>
      {children}
    </div>
  );
}

export function GradientText({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cn("gradient-text", className)}>{children}</span>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" ? "text-center mx-auto max-w-2xl" : "", className)}>
      {eyebrow && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-3">
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

export function FloatingBadge({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "glass-card animate-float inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-foreground shadow-md",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Chip({
  active = false,
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150 cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2",
        active
          ? "btn-gradient text-white shadow-sm"
          : "border border-border bg-card/80 text-muted-foreground hover:text-foreground hover:border-indigo-500/40 hover:bg-card",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function BrandLogo({ size = "md" }: { size?: "sm" | "md" }) {
  const box = size === "sm" ? "w-8 h-8 rounded-lg" : "w-9 h-9 rounded-xl";
  const icon = size === "sm" ? 17 : 19;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
      <span
        className={cn(
          "btn-gradient inline-grid place-items-center text-white shadow-sm shrink-0",
          box,
        )}
      >
        <ScanLine size={icon} />
      </span>
      <span className="font-display text-base sm:text-lg font-bold tracking-tight text-foreground">
        Clari<span className="gradient-text">Scope</span>
      </span>
    </span>
  );
}
