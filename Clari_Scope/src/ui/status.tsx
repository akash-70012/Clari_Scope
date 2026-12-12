import { Check, CircleHelp, CircleDashed, GitBranch, Ban, TriangleAlert } from "lucide-react";
import type { Status } from "@/types";

export const statusIcon = {
  Confirmed: Check,
  Unclear: CircleHelp,
  Missing: CircleDashed,
  Conditional: GitBranch,
  "Explicitly Rejected": Ban,
  "Conflict Detected": TriangleAlert,
};

export function StatusBadge({ status, count }: { status: Status; count?: number }) {
  const Icon = statusIcon[status];
  return (
    <span className={`status-badge status-${status.replaceAll(" ", "-")}`}>
      <Icon size={12} aria-hidden="true" />
      <span>
        {count !== undefined ? `${count} ` : ""}
        {status}
      </span>
    </span>
  );
}

export function jump(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "center",
  });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
  el.focus({ preventScroll: true });
}
