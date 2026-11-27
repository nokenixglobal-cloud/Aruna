import { redirect } from "next/navigation";

export default function LegacyDocumentNotificationSettingsRoute(): never {
  redirect("/dashboard/pengaturan/notifikasi");
}

