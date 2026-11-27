import StatusPill from "@/components/ui/common/StatusPill";
import { getMutasiStatusLabel } from "../utils/mutasi";

export default function MutasiStatusPill({ status }: { status: string }) {
  return <StatusPill status={status} label={getMutasiStatusLabel(status)} size="xs" />;
}
