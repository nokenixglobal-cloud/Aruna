//============================================
//apps\web\workspace\components\ModuleHero.tsx
//============================================
"use client";
import { Building2, Store } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import { getIcon } from "@/constants/icons";
import { useWorkspace } from "../hooks/useWorkspace";
export default function ModuleHero() {
  const {
    hero,
    company,
    activeUnit,
    isAdminMode,
    isTenantWorkspace,
    rootMenu,
  } = useWorkspace();
  const isCompanyWorkspace = Boolean(
    !isAdminMode && !isTenantWorkspace && !activeUnit && company,
  );
  const WorkspaceIcon = isTenantWorkspace
    ? Store
    : isCompanyWorkspace
      ? Building2
      : getIcon(rootMenu?.icon) ?? Building2;

  const title = hero.title?.trim()
    || (isCompanyWorkspace ? company?.company_name : activeUnit?.nama_unit)
    || "Dashboard";
  const subtitle = isTenantWorkspace
    ? "Ringkasan operasional toko"
    : isCompanyWorkspace
      ? "Ringkasan operasional perusahaan"
      : hero.subtitle?.trim() || "Ringkasan operasional unit usaha";

  return (
    <PageHeader
      title={title}
      subtitle={subtitle}
      icon={<WorkspaceIcon size={27} strokeWidth={1.9} />}
      badge={
        isAdminMode
          ? "Admin"
          : isTenantWorkspace
            ? "Tenant"
            : isCompanyWorkspace
              ? "Company"
              : "Unit Usaha"
      }
      gradient
    />
  );
}
