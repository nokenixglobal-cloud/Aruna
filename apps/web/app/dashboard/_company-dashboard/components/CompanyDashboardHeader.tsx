"use client";

import { Building2, CalendarDays, RefreshCw } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import PageHeader from "@/components/ui/common/PageHeader";

import { formatCompanyDashboardCount, formatCompanyDashboardDate } from "../utils/company-dashboard.format";

type CompanyDashboardHeaderProps = {
  companyName: string;
  unitCount: number;
  isAdminMode: boolean | null;
  loading: boolean;
  contextLoading: boolean;
  onRefresh: () => void;
};

export default function CompanyDashboardHeader({
  companyName,
  unitCount,
  isAdminMode,
  loading,
  contextLoading,
  onRefresh,
}: CompanyDashboardHeaderProps) {
  return (
    <div className="space-y-3">
      <PageHeader
        title={companyName}
        subtitle="Pantau ringkasan perusahaan dan unit usaha yang dapat diakses akun ini."
        icon={<Building2 size={27} strokeWidth={1.9} />}
        badge={isAdminMode ? "View only" : "Dashboard Company"}
        gradient
        actions={(
          <ActionButton
            type="button"
            variant="primary"
            size="md"
            icon={RefreshCw}
            loading={loading}
            disabled={loading || contextLoading || isAdminMode === null}
            onClick={onRefresh}
          >
            {loading ? "Memuat…" : "Muat ulang"}
          </ActionButton>
        )}
      />

      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-soft)]">
        <span className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2">
          <CalendarDays size={14} className="text-[var(--primary)]" />
          {formatCompanyDashboardDate()}
        </span>
        <span className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2">
          <Building2 size={14} className="text-[var(--primary)]" />
          {formatCompanyDashboardCount(unitCount)} unit terhubung
        </span>
      </div>
    </div>
  );
}
