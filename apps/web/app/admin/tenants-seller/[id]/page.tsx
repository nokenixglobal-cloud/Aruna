//===============================================
//apps\web\app\admin\tenants-seller\[id]\page.tsx
//===============================================
"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, CreditCard, MapPin, Store } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import AdminGuard from "../../adminGuard";
import { getTenantSeller } from "../services/tenant-seller.service";
import type { TenantSeller } from "../types/tenant-seller.types";
import { formatTenantAmount, formatTenantDate, getTenantBillingCycleLabel } from "../utils/tenant-seller-format";

function Info({ label, value }: { label: string; value: unknown }) {
  return <div className="border-b border-[var(--border-soft)] py-3"><p className="text-xs text-[var(--text-soft)]">{label}</p><p className="mt-1 break-words text-sm font-medium text-[var(--fg)]">{value ? String(value) : "—"}</p></div>;
}

export default function TenantSellerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [tenant, setTenant] = useState<TenantSeller | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getTenantSeller(id)
      .then((result) => { if (active) setTenant(result); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Gagal memuat detail tenant."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  return <AdminGuard><div className="space-y-6">
    <PageHeader title="Detail" highlight={tenant?.nama || "Tenant Seller"} subtitle="Profil tenant, kontak, bidang usaha, dan wilayah." icon={Store} actions={<ActionButton variant="secondary" size="sm" onClick={() => router.push("/admin/tenants-seller")}><ArrowLeft size={15} className="mr-1.5" />Kembali</ActionButton>} />
    {loading ? <GlassCard className="p-10 text-center text-sm text-[var(--text-soft)]">Memuat detail tenant…</GlassCard> : error || !tenant ? <EmptyState variant="dashed" title="Detail Tenant Tidak Tersedia" description={error || "Tenant tidak ditemukan."} /> : <>
      <GlassCard className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Store size={20} /></span><div><h2 className="text-base font-semibold text-[var(--fg)]">Profil Tenant</h2><p className="text-xs text-[var(--text-soft)]">Identitas toko dan kontak pemilik tenant</p></div></div>
        <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          <Info label="Nama toko" value={tenant.nama} /><Info label="Bidang usaha" value={tenant.bidang_nama} /><Info label="Status" value={tenant.is_active === true || tenant.is_active === 1 ? "Aktif" : "Nonaktif"} />
          <Info label="Email akun pemilik" value={tenant.email} /><Info label="Nomor HP pemilik" value={tenant.no_hp} /><Info label="Email toko" value={tenant.email_toko} /><Info label="Telepon toko" value={tenant.telepon_toko} /><Info label="Tagline" value={tenant.tagline} /><Info label="Tanggal terdaftar" value={tenant.created_at ? new Date(tenant.created_at).toLocaleString("id-ID") : null} />
        </div>
      </GlassCard>
      <GlassCard className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><CreditCard size={20} /></span><div><h2 className="text-base font-semibold text-[var(--fg)]">Langganan</h2><p className="text-xs text-[var(--text-soft)]">Periode aktif dan jadwal pembayaran tenant</p></div></div>
        <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          <Info label="Periode berlangganan" value={getTenantBillingCycleLabel(tenant.subscription_billing_cycle)} />
          <Info label="Nilai langganan" value={formatTenantAmount(tenant.subscription_amount)} />
          <Info label="Aktif sejak" value={formatTenantDate(tenant.subscription_started_at)} />
          <Info label="Jatuh tempo" value={formatTenantDate(tenant.payment_due_at)} />
        </div>
      </GlassCard>
      <GlassCard className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><MapPin size={20} /></span><div><h2 className="text-base font-semibold text-[var(--fg)]">Alamat & Wilayah</h2><p className="text-xs text-[var(--text-soft)]">Lokasi toko yang tercatat di profil tenant</p></div></div>
        <div className="grid gap-x-8 sm:grid-cols-2"><Info label="Provinsi" value={tenant.provinsi} /><Info label="Kabupaten / Kota" value={tenant.kabupaten} /><div className="sm:col-span-2"><Info label="Alamat" value={[tenant.alamat, tenant.alamat_detail].filter(Boolean).join(", ")} /></div></div>
      </GlassCard>
    </>}
  </div></AdminGuard>;
}
