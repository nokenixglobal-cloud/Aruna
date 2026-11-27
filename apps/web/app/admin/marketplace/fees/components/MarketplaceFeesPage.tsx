//====================================================================
//apps\web\app\admin\marketplace\fees\components\MarketplaceFeesPage.tsx
//====================================================================

"use client";

import { useState } from "react";
import { Pencil, Receipt } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import useMarketplaceFees from "../hooks/useMarketplaceFees";
import FeePolicyOverview from "./FeePolicyOverview";
import FeeSettingsDrawer from "./FeeSettingsDrawer";

export default function MarketplaceFeesPage() {
  const fees = useMarketplaceFees();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const save = async () => { if (await fees.save()) setDrawerOpen(false); };

  if (fees.loading) return <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
    <PageHeader title="Biaya Admin Marketplace" subtitle="Atur skema dan tarif biaya admin marketplace." icon={Receipt} />
    <EmptyState title="Memuat pengaturan biaya admin..." />
  </div>;

  return <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
    <PageHeader title="Biaya Admin Marketplace"
      subtitle="Lihat ringkasan dan simulasi, lalu ubah kebijakan jika diperlukan."
      icon={Receipt} />
    {fees.error && !drawerOpen && <div role="alert" className="rounded-2xl border border-rose-300/70 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">{fees.error}</div>}
    {fees.success && <div role="status" className="rounded-2xl border border-emerald-300/70 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">{fees.success}</div>}
    <FeePolicyOverview settings={fees.settings} />
    <StickyActionCard
      icon={<Receipt size={17} />}
      title="Pengaturan biaya admin"
      description="Ubah status kebijakan, metode perhitungan, dan tarif."
      action={<ActionButton variant="primary" icon={<Pencil size={16} />} onClick={() => setDrawerOpen(true)}>Ubah Pengaturan</ActionButton>}
    />
    <FeeSettingsDrawer open={drawerOpen} settings={fees.settings} categories={fees.categories} saving={fees.saving}
      error={fees.error} onClose={() => setDrawerOpen(false)} onUpdate={fees.update} onSave={save} />
  </div>;
}
