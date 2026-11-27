import { redirect } from "next/navigation";

export default function LegacyAccountingPeriodsRedirect() {
  redirect("/dashboard/keuangan/pengaturan/periode-akuntansi");
}
