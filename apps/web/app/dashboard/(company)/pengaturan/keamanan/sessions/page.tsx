//======================================================================
//apps\web\app\dashboard\(company)\pengaturan\keamanan\sessions\page.tsx
//======================================================================
import { SecuritySettingsPage } from "@/shared/base-features/pengaturan/security";

export default function CompanySecuritySessionsRoute() {
  return <SecuritySettingsPage scope="company" backHref="/dashboard/pengaturan/keamanan" />;
}
