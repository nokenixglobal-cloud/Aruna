"use client";

import { RotateCw } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import CombinedTransactionSummary from "@/workspace/components/CombinedTransactionSummary";

import { useCompanyDashboard } from "../hooks/useCompanyDashboard";
import CompanyDashboardHeader from "./CompanyDashboardHeader";
import DashboardNotice from "./DashboardNotice";
import MarketplaceSection from "./MarketplaceSection";
import OfflineSalesSection from "./OfflineSalesSection";
import RecentActivityCard from "./RecentActivityCard";
import SalesAnalyticsSection from "./SalesAnalyticsSection";

export default function CompanyDashboardPage() {
  const {
    company,
    units,
    companyUuid,
    isAdminMode,
    contextLoading,
    summary,
    loading,
    error,
    refresh,
    statById,
  } = useCompanyDashboard();

  const companyName = company?.company_name || "Company Anda";
  const retryAction = (
    <ActionButton
      type="button"
      variant="outline"
      size="sm"
      icon={RotateCw}
      onClick={() => void refresh()}
    >
      Coba lagi
    </ActionButton>
  );

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-12 text-[var(--fg)] lg:space-y-8">
      <CompanyDashboardHeader
        companyName={companyName}
        unitCount={units.length}
        isAdminMode={isAdminMode}
        loading={loading}
        contextLoading={contextLoading}
        onRefresh={() => void refresh()}
      />

      {isAdminMode ? (
        <DashboardNotice
          title="Ringkasan ini khusus akun company"
          message="Masuk melalui akun company untuk melihat data gabungan unit usaha. Dashboard ini tidak menampilkan angka contoh."
        />
      ) : !companyUuid && !contextLoading ? (
        <DashboardNotice
          title="Company aktif belum ditemukan"
          message="Data dashboard company belum bisa dimuat karena akun ini belum memiliki konteks company."
          role="alert"
        />
      ) : (
        <>
          {error && (
            <DashboardNotice
              title="Data dashboard gagal dimuat"
              message={error}
              role="alert"
              tone="danger"
              action={retryAction}
            />
          )}

          {summary.context.capabilities.sales && summary.context.capabilities.marketplace && (
            <CombinedTransactionSummary
              offlineCount={statById.get("total_transactions") ?? 0}
              onlineCount={summary.marketplace.orderCount}
              offlineAmount={statById.get("total_sales") ?? 0}
              onlineAmount={summary.marketplace.paidOrderTotal}
              loading={loading}
            />
          )}

          {summary.context.capabilities.sales && (
            <OfflineSalesSection loading={loading} statById={statById} />
          )}

          <SalesAnalyticsSection
            summary={summary}
            units={units}
            loading={loading}
            contextLoading={contextLoading}
          />

          {summary.context.capabilities.marketplace && (
            <MarketplaceSection summary={summary} loading={loading} />
          )}

          {(summary.context.capabilities.sales || summary.context.capabilities.marketplace) && (
            <RecentActivityCard summary={summary} loading={loading} />
          )}

          {!summary.context.capabilities.sales &&
            !summary.context.capabilities.marketplace &&
            !error &&
            !loading && (
              <GlassCard className="p-5 text-sm text-[var(--text-soft)] sm:p-6">
                Ringkasan transaksi tidak tersedia untuk izin modul akun ini. Pintasan unit yang dapat diakses tetap tersedia di kartu Unit Usaha.
              </GlassCard>
            )}
        </>
      )}
    </div>
  );
}
