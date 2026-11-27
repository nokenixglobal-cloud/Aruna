import { redirect } from "next/navigation";

export default function LegacyApprovalNotificationSettingsRoute(): never {
  redirect("/dashboard/pengaturan/notifikasi");
}

