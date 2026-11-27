"use client";

import { useMemo } from "react";
import { Activity, ArrowLeftRight, Boxes, Building2, CalendarClock, CircleDollarSign, Trash2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useAssetsDashboard } from "../shared/hooks/useAssetsDashboard";
import AssetDashboardMetrics from "../shared/components/AssetDashboardMetrics";
import { useDashboard } from "@/app/dashboard/_core";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import BarChartUsage from "@/components/ui/charts/BarChartUsage";
import ActionButton from "@/components/ui/buttons/ActionButton";

type ActivityEntry = {
  id: string;
  title: string;
  description: string;
  date: string;
  kind: "asset" | "movement" | "disposal";
};

function safeDate(value: unknown) {
  if (!value) return "";
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function formatDate(value: string) {
  if (!value) return "Tanggal tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(value));
}

export default function AssetsDashboardPage() {
  const { isAdminMode } = useDashboard();
  const { assets, movements, disposals, loading, error, reload } = useAssetsDashboard(isAdminMode === null ? null : !isAdminMode);

  const categoryData = useMemo(() => {
    const counts = new Map<string, number>();
    assets.forEach((asset) => {
      const label = asset.kategori?.name || "Tanpa Kategori";
      counts.set(label, (counts.get(label) ?? 0) + 1);
    });
    return [...counts.entries()]
      .map(([nama, total]) => ({ nama, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);
  }, [assets]);

  const recentActivities = useMemo<ActivityEntry[]>(() => {
    const assetNameById = new Map(assets.map((asset) => [asset.id, asset.nama_aset]));
    const assetRows = assets.map((asset) => ({
      id: `asset-${asset.id}`,
      title: "Aset terdaftar",
      description: asset.nama_aset,
      date: safeDate(asset["created_at"]),
      kind: "asset" as const,
    }));
    const movementRows = movements.map((movement) => {
      const row = movement as Record<string, unknown>;
      return {
        id: `movement-${movement.id}`,
        title: "Mutasi lokasi",
        description: assetNameById.get(String(row.asset_id ?? "")) || "Aset",
        date: safeDate(row.created_at ?? row.tanggal_mulai),
        kind: "movement" as const,
      };
    });
    const disposalRows = disposals.map((disposal) => {
      const row = disposal as Record<string, unknown>;
      const status = row.status ? ` · ${String(row.status)}` : "";
      return {
        id: `disposal-${disposal.id}`,
        title: "Pengajuan disposal",
        description: `${assetNameById.get(String(row.asset_id ?? "")) || "Aset"}${status}`,
        date: safeDate(row.created_at ?? row.tanggal_pengajuan),
        kind: "disposal" as const,
      };
    });
    return [...assetRows, ...movementRows, ...disposalRows]
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
      .slice(0, 8);
  }, [assets, movements, disposals]);

  const activeAssets = assets.filter((asset) => {
    const status = typeof asset.status === "string" ? asset.status : asset.status?.name;
    return String(status ?? "").toLowerCase() === "aktif";
  }).length;

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader
        title="Dashboard Aset & Fasilitas"
        subtitle="Ringkasan aset, pergerakan, dan pelepasan aset company."
        icon={<Building2 size={24} />}
        className="mt-6"
      />

      {error ? (
        <GlassCard className="p-4 sm:p-5">
          <EmptyState
            title="Ringkasan aset belum dapat dimuat"
            description={error}
            action={<ActionButton onClick={() => void reload()}>Muat Ulang</ActionButton>}
            variant="compact"
          />
        </GlassCard>
      ) : (
        <>
          <AssetDashboardMetrics data={{ assets, movements, disposals }} />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              <GlassCard className="p-4 sm:p-5">
                <div className="mb-4 flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
                    <Boxes size={17} />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold">Komposisi Aset per Kategori</h2>
                    <p className="mt-1 text-xs text-[var(--text-soft)]">Jumlah aset terdaftar pada setiap kategori.</p>
                  </div>
                </div>
                {loading ? (
                  <div className="flex h-64 items-center justify-center text-sm text-[var(--text-soft)]">Memuat komposisi aset…</div>
                ) : categoryData.length ? (
                  <BarChartUsage data={categoryData} unitLabel="aset" height={280} />
                ) : (
                  <EmptyState title="Belum ada komposisi aset" description="Grafik akan terisi setelah aset diregistrasi." variant="compact" />
                )}
              </GlassCard>

              <GlassCard className="p-4 sm:p-5">
                <div className="mb-4 flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
                    <Activity size={17} />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold">Aktivitas Aset Terbaru</h2>
                    <p className="mt-1 text-xs text-[var(--text-soft)]">Registrasi, perpindahan lokasi, dan pengajuan disposal terbaru.</p>
                  </div>
                </div>
                {loading ? (
                  <div className="py-8 text-center text-sm text-[var(--text-soft)]">Memuat aktivitas…</div>
                ) : recentActivities.length ? (
                  <div className="divide-y divide-[var(--border-soft)]">
                    {recentActivities.map((item) => <ActivityRow key={item.id} item={item} />)}
                  </div>
                ) : (
                  <EmptyState title="Belum ada aktivitas aset" description="Aktivitas akan muncul saat aset dicatat atau dikelola." variant="compact" />
                )}
              </GlassCard>
            </div>

            <GlassCard className="h-fit p-4 sm:p-5">
              <div className="mb-4 flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
                  <CalendarClock size={17} />
                </span>
                <div>
                  <h2 className="text-sm font-bold">Kondisi Pengelolaan</h2>
                  <p className="mt-1 text-xs text-[var(--text-soft)]">Ringkasan dari data aktual company.</p>
                </div>
              </div>
              <div className="space-y-4">
                <InsightRow icon={Boxes} label="Aset Aktif" value={`${activeAssets} dari ${assets.length}`} />
                <InsightRow icon={ArrowLeftRight} label="Riwayat Mutasi" value={String(movements.length)} />
                <InsightRow icon={Trash2} label="Pengajuan Disposal" value={String(disposals.length)} />
                <InsightRow icon={CircleDollarSign} label="Nilai Perolehan" value={`Rp ${assets.reduce((sum, asset) => sum + Number(asset.nilai_perolehan || 0), 0).toLocaleString("id-ID")}`} />
              </div>
            </GlassCard>
          </div>
        </>
      )}
    </div>
  );
}

function ActivityRow({ item }: { item: ActivityEntry }) {
  const Icon = item.kind === "asset" ? Boxes : item.kind === "movement" ? ArrowLeftRight : Trash2;
  return (
    <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]"><Icon size={16} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold">{item.title}</p>
        <p className="mt-0.5 truncate text-xs text-[var(--text-soft)]">{item.description}</p>
      </div>
      <time className="shrink-0 text-[10px] text-[var(--text-soft)]">{formatDate(item.date)}</time>
    </div>
  );
}

function InsightRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-[var(--border-soft)] pb-3 last:border-0 last:pb-0">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-soft)] text-[var(--primary)]"><Icon size={15} /></span>
      <span className="min-w-0 flex-1 text-xs text-[var(--text-soft)]">{label}</span>
      <strong className="max-w-[55%] text-right text-xs font-bold text-[var(--fg)]">{value}</strong>
    </div>
  );
}
