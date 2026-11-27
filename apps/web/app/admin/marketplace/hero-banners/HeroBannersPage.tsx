"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, Image as ImageIcon, Images, Plus, Sparkles, X } from "lucide-react";
import AdminGuard from "../../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import HeroBannerList from "./components/HeroBannerList";
import HeroBannerForm from "./components/HeroBannerForm";
import useHeroBanners from "./hooks/useHeroBanners";

function SummaryCard({ icon: Icon, label, value, detail }: { icon: typeof ImageIcon; label: string; value: number; detail: string }) {
  return <GlassCard className="!rounded-2xl !p-4 sm:!p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Icon size={18} /></span><div><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-soft)]">{label}</p><p className="mt-0.5 text-2xl font-black text-[var(--fg)]">{value}</p><p className="text-[11px] text-[var(--text-soft)]">{detail}</p></div></div></GlassCard>;
}

export default function HeroBannersPage() {
  const state = useHeroBanners();
  useEffect(() => {
    if (!state.success) return;
    const timer = window.setTimeout(() => state.setSuccess(null), 4500);
    return () => window.clearTimeout(timer);
  }, [state.success, state.setSuccess]);

  if (state.loading) return <AdminGuard><EmptyState title="Memuat banner marketplace..." /></AdminGuard>;

  return <AdminGuard>
    <div className="space-y-6 pb-32">
      <PageHeader title="Banner Hero Marketplace" subtitle="Kelola materi visual yang tampil bergantian pada bagian hero halaman produk marketplace." icon={<Images size={27} />} />

      {state.error && <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600"><AlertCircle size={17} className="mt-0.5 shrink-0" /><span className="flex-1">{state.error}</span><button type="button" onClick={() => state.setError(null)} aria-label="Tutup pesan" className="rounded-lg p-1 hover:bg-red-500/10"><X size={15} /></button></div>}
      {state.success && <div role="status" className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-600"><CheckCircle2 size={17} className="mt-0.5 shrink-0" /><span className="flex-1">{state.success}</span><button type="button" onClick={() => state.setSuccess(null)} aria-label="Tutup pesan" className="rounded-lg p-1 hover:bg-emerald-500/10"><X size={15} /></button></div>}

      <div className="grid gap-3 sm:grid-cols-3"><SummaryCard icon={ImageIcon} label="Total banner" value={state.stats.total} detail="Materi tersimpan" /><SummaryCard icon={Images} label="Aktif" value={state.stats.active} detail="Dapat ditayangkan" /><SummaryCard icon={Sparkles} label="Terjadwal" value={state.stats.scheduled} detail="Memiliki batas tanggal" /></div>

      <HeroBannerList items={state.items} onEdit={state.openEdit} onToggle={(item) => void state.toggle(item)} onDelete={(item) => void state.remove(item)} />

      <StickyActionCard icon={<Images size={17} />} title="Kelola banner marketplace" description="Banner aktif ditampilkan di halaman produk menurut urutan dan periode yang ditentukan." action={<ActionButton icon={Plus} onClick={state.openCreate} size="sm">Tambah Banner</ActionButton>} />

      <HeroBannerForm open={state.drawerOpen} selected={state.selected} form={state.form} saving={state.saving} imageFile={state.imageFile} onClose={() => state.setDrawerOpen(false)} onChange={state.updateField} onImageChange={state.setImageFile} onSave={() => void state.save()} />
    </div>
  </AdminGuard>;
}
