import { AccessRulesPage } from "@/shared/base-features/pengaturan/access-rules";

export default function SystemAccessRulesRoute() {
  return <AccessRulesPage mode="SYSTEM" backHref="/admin/settings" />;
}
