import type { MaintenanceStatus } from "../types/asset-maintenance.types";
import { maintenanceStatusLabel } from "../utils/asset-maintenance.utils";

const tone: Record<MaintenanceStatus, string> = {
  draft: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
  pending_approval: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  approved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  scheduled: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  in_progress: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  completed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  cancelled: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
};

export default function MaintenanceStatusBadge({ status }: { status: MaintenanceStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${tone[status]}`}>{maintenanceStatusLabel(status)}</span>;
}
