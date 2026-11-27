import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";

type DashboardNoticeProps = {
  title: string;
  message: string;
  role?: "status" | "alert";
  tone?: "warning" | "danger";
  action?: ReactNode;
};

export default function DashboardNotice({
  title,
  message,
  role = "status",
  tone = "warning",
  action,
}: DashboardNoticeProps) {
  const toneClasses = tone === "danger"
    ? "border-red-500/20 bg-red-500/5 text-red-600"
    : "border-amber-500/20 bg-amber-500/5 text-amber-600";

  return (
    <GlassCard className={`p-5 sm:p-6 ${toneClasses}`} role={role}>
      <div className="flex items-start gap-3">
        <CircleAlert className="mt-0.5 shrink-0" size={19} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">{title}</p>
          <p className="mt-1 text-sm text-[var(--text-soft)]">{message}</p>
        </div>
        {action}
      </div>
    </GlassCard>
  );
}
