import { SecuritySettingsPage } from "@/shared/base-features/pengaturan/security";

export default function CompanySecuritySettingsRoute() {
  return <SecuritySettingsPage scope="company" backHref="/dashboard/pengaturan/notifikasi" />;
}
