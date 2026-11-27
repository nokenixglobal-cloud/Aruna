import { AccessRulesPage } from "@/shared/base-features/pengaturan/access-rules";

export default function CompanyAccessRulesRoute() {
  return <AccessRulesPage mode="COMPANY" backHref="/dashboard/pengaturan/keamanan" />;
}
