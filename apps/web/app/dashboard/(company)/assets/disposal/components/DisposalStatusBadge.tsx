import type { DisposalStatus } from "../types/asset-disposal";
import { disposalStatusLabel } from "../utils/asset-disposal.utils";

const styles: Record<DisposalStatus, string> = {
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  approved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  executed: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
};

export default function DisposalStatusBadge({ status }: { status: DisposalStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}>{disposalStatusLabel(status)}</span>;
}
