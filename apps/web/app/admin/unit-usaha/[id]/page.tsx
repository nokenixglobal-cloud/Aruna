//===========================================
//apps\web\app\admin\unit-usaha\[id]\page.tsx
//===========================================
"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  Clock3,
  CreditCard,
  Image as ImageIcon,
  MapPin,
  Share2,
  Store,
  UserRound,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import AdminGuard from "../../adminGuard";
import { getUnitUsahaDetail } from "../services/unit-usaha.service";
import type { UnitUsahaDetail } from "../types/unit-usaha.types";
import { formatUnitAmount, formatUnitDate, getUnitBillingCycleLabel } from "../unit-usaha-format";

function Info({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div className="min-w-0 border-b border-[var(--border-soft)] py-3">
      <p className="text-xs text-[var(--text-soft)]">{label}</p>
      <div className="mt-1 break-words text-sm font-medium text-[var(--fg)]">{value || "—"}</div>
    </div>
  );
}

function Section({ icon, title, description, children }: { icon: ReactNode; title: string; description: string; children: ReactNode }) {
  return (
    <GlassCard className="p-5 sm:p-6">
      <div className="mb-3 flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">{icon}</span>
        <div><h2 className="text-base font-semibold text-[var(--fg)]">{title}</h2><p className="text-xs text-[var(--text-soft)]">{description}</p></div>
      </div>
      {children}
    </GlassCard>
  );
}

function formatTime(value?: string | null) {
  return value ? String(value).slice(0, 5) : "—";
}

function resolveUnitImageUrl(value: string | null | undefined, folder: "unit-logo" | "unit-banner") {
  const src = value?.trim();
  if (!src) return undefined;
  if (/^(data:|blob:|https?:\/\/)/i.test(src)) return src;

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  try {
    const origin = new URL(apiUrl).origin;
    if (src.startsWith("/")) return `${origin}${src}`;
    if (src.startsWith("uploads/")) return `${origin}/${src}`;
    // Upload API stores just the generated filename in company_units.
    return `${origin}/uploads/${folder}/${src}`;
  } catch {
    return src;
  }
}

function UnitLogo({ src, name }: { src?: string | null; name?: string | null }) {
  const imageUrl = resolveUnitImageUrl(src, "unit-logo");
  const [failed, setFailed] = useState(!imageUrl);

  useEffect(() => setFailed(!imageUrl), [imageUrl]);

  return (
    <div className="grid h-full min-h-[108px] w-full shrink-0 place-items-center overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-muted)]">
      {imageUrl && !failed ? (
        <img
          src={imageUrl}
          alt={`Logo ${name || "unit usaha"}`}
          className="h-full w-full object-contain p-2"
          onError={() => setFailed(true)}
        />
      ) : (
        <ImageIcon size={26} className="text-[var(--text-soft)]" aria-hidden="true" />
      )}
    </div>
  );
}

export default function UnitUsahaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [unit, setUnit] = useState<UnitUsahaDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    getUnitUsahaDetail(id)
      .then((data) => { if (current) setUnit(data); })
      .catch((reason: unknown) => { if (current) setError(reason instanceof Error ? reason.message : "Gagal memuat detail unit usaha."); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [id]);

  return (
    <AdminGuard>
      <div className="space-y-6">
        <PageHeader
          title="Detail Unit Usaha"
          highlight={unit?.nama_unit || "Informasi lengkap unit"}
          subtitle={unit?.nama_perusahaan || "Profil operasional, langganan, dan konfigurasi unit usaha."}
          icon={Store}
          actions={<ActionButton variant="secondary" size="sm" onClick={() => router.push("/admin/unit-usaha")}><ArrowLeft size={15} className="mr-1.5" />Kembali</ActionButton>}
        />

        {loading ? (
          <GlassCard className="p-12 text-center text-sm text-[var(--text-soft)]">Memuat detail unit usaha…</GlassCard>
        ) : error || !unit ? (
          <EmptyState variant="dashed" title="Detail Unit Usaha Tidak Tersedia" description={error || "Unit usaha tidak ditemukan."} />
        ) : (
          <>
            <Section icon={<Store size={20} />} title="Identitas Unit" description="Nama, bidang usaha, dan profil operasional unit.">
              <div className="mb-4 grid grid-cols-[92px_minmax(0,1fr)] items-stretch gap-3 sm:grid-cols-[112px_minmax(0,1fr)] sm:gap-5">
                <UnitLogo src={unit.unit_logo} name={unit.nama_unit} />
                <div className="grid min-w-0 grid-cols-2 gap-x-4 sm:gap-x-8">
                  <div className="min-w-0 border-b border-[var(--border-soft)] py-2 sm:py-2.5">
                    <p className="text-xs text-[var(--text-soft)]">Nama Unit</p>
                    <p className="mt-1 break-words text-sm font-semibold text-[var(--fg)] sm:text-base">{unit.nama_unit || "Unit tanpa nama"}</p>
                  </div>
                  <div className="min-w-0 border-b border-[var(--border-soft)] py-2 sm:py-2.5">
                    <p className="text-xs text-[var(--text-soft)]">Status Unit</p>
                    <div className="mt-1"><StatusPill status={unit.status} /></div>
                  </div>
                  <div className="min-w-0 border-b border-[var(--border-soft)] py-2 sm:py-2.5">
                    <p className="text-xs text-[var(--text-soft)]">Bidang Usaha</p>
                    <p className="mt-1 break-words text-sm font-medium text-[var(--fg)]">{unit.bidang_usaha_name || unit.bidang_usaha || "—"}</p>
                  </div>
                  <div className="min-w-0 border-b border-[var(--border-soft)] py-2 sm:py-2.5">
                    <p className="text-xs text-[var(--text-soft)]">Slug</p>
                    <p className="mt-1 break-words text-sm font-medium text-[var(--fg)]">{unit.slug || "—"}</p>
                  </div>
                  <div className="col-span-2 min-w-0 py-2 sm:py-2.5">
                    <p className="text-xs text-[var(--text-soft)]">Tagline</p>
                    <p className="mt-1 break-words text-sm font-medium text-[var(--fg)]">{unit.tagline || "—"}</p>
                  </div>
                </div>
              </div>
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Status Company" value={<StatusPill status={unit.company_is_active ? "active" : "inactive"} />} />
                <Info label="Identitas dikunci" value={unit.is_identity_final ? "Ya" : "Belum"} />
                {unit.identity_locked_at && <Info label="Dikunci sejak" value={formatUnitDate(unit.identity_locked_at)} />}
              </div>
              <div className="mt-4 border-t border-[var(--border-soft)] pt-4">
                <p className="text-xs text-[var(--text-soft)]">Keterangan</p>
                <p className="mt-1 w-full whitespace-pre-wrap break-words text-sm leading-6 text-[var(--fg)]">{unit.description || "Belum ada keterangan unit usaha."}</p>
              </div>
              {unit.banner && (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {unit.banner && <div><p className="mb-2 text-xs font-medium text-[var(--text-soft)]">Banner</p><img src={resolveUnitImageUrl(unit.banner, "unit-banner")} alt={`Banner ${unit.nama_unit}`} className="h-24 w-full rounded-xl border border-[var(--border-soft)] object-cover" /> </div>}
                </div>
              )}
            </Section>

            <Section icon={<Building2 size={20} />} title="Company Induk" description="Company tempat unit usaha ini terdaftar.">
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Nama Company" value={unit.nama_perusahaan} />
                <Info label="Bentuk Company" value={unit.company_type_kode} />
                <Info label="Status Company" value={<StatusPill status={unit.company_is_active ? "active" : "inactive"} />} />
                <Info label="Email Company" value={unit.company_email} />
                <Info label="Telepon Company" value={unit.company_phone} />
                <Info label="Pemilik Company" value={unit.company_owner_name} />
                <Info label="Email pemilik" value={unit.company_owner_email} />
                <Info label="Nomor HP pemilik" value={unit.company_owner_phone} />
              </div>
            </Section>

            <Section icon={<MapPin size={20} />} title="Alamat & Lokasi" description="Alamat operasional dan titik lokasi unit usaha.">
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Provinsi" value={unit.provinsi} />
                <Info label="Kota / Kabupaten" value={unit.kabupaten} />
                <Info label="Kecamatan" value={unit.kecamatan} />
                <Info label="Desa / Kelurahan" value={unit.desa} />
                <Info label="Kode pos" value={unit.shipping_postal_code} />
                <Info label="Koordinat" value={unit.shipping_latitude != null && unit.shipping_longitude != null ? `${unit.shipping_latitude}, ${unit.shipping_longitude}` : undefined} />
                <div className="sm:col-span-2 lg:col-span-3"><Info label="Alamat lengkap" value={unit.alamat_unit} /></div>
              </div>
            </Section>

            <Section icon={<UserRound size={20} />} title="Kontak & Operasional" description="Saluran komunikasi dan jam layanan unit.">
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Email unit" value={unit.email} />
                <Info label="Telepon unit" value={unit.telepon} />
                <Info label="Jam operasional" value={unit.jam_buka || unit.jam_tutup ? `${formatTime(unit.jam_buka)} – ${formatTime(unit.jam_tutup)}` : undefined} />
                <Info label="Akun pengguna unit" value={unit.unit_user_name} />
                <Info label="Email akun unit" value={unit.unit_user_email} />
                <Info label="Nomor HP akun unit" value={unit.unit_user_phone} />
              </div>
            </Section>

            <Section icon={<Share2 size={20} />} title="Media Sosial" description="Akun publik yang dicantumkan pada profil unit.">
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Instagram" value={unit.instagram} />
                <Info label="Facebook" value={unit.facebook} />
                <Info label="TikTok" value={unit.tiktok} />
              </div>
            </Section>

            <Section icon={<CalendarClock size={20} />} title="Langganan Unit" description="Siklus paket, biaya, dan tanggal penagihan unit.">
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Periode paket" value={getUnitBillingCycleLabel(unit.subscription_billing_cycle)} />
                <Info label={unit.amount_from_current_price ? "Harga master saat ini" : "Nilai paket tersimpan"} value={formatUnitAmount(unit.subscription_amount)} />
                <Info label="Aktif sejak" value={formatUnitDate(unit.subscription_started_at)} />
                <Info label="Jatuh tempo" value={formatUnitDate(unit.payment_due_at)} />
                <Info label="Nonaktif sejak" value={formatUnitDate(unit.unit_deactivated_at)} />
                <Info label="Dapat dihapus permanen" value={unit.deletion_eligible ? "Ya, masa retensi terpenuhi" : "Belum memenuhi masa retensi"} />
              </div>
              {unit.amount_from_current_price && <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">Biaya historis belum tersimpan sebagai snapshot. Nilai yang ditampilkan menggunakan harga master saat ini.</p>}
            </Section>

            <Section icon={<CreditCard size={20} />} title="Rekening & Metode Pembayaran" description="Informasi penerimaan pembayaran yang dikaitkan ke unit.">
              <div className="grid gap-5 lg:grid-cols-2">
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-[var(--fg)]">Rekening bank</h3>
                  {unit.bank_accounts?.length ? <div className="space-y-3">{unit.bank_accounts.map((account, index) => <div key={String(account.id ?? index)} className="rounded-xl border border-[var(--border-soft)] p-3"><p className="font-medium text-[var(--fg)]">{String(account.account_name || "Rekening")}</p><p className="mt-1 text-sm text-[var(--text-soft)]">{[account.bank_name, account.account_number].filter(Boolean).join(" · ") || "Detail rekening belum lengkap"}</p><p className="mt-1 text-xs text-[var(--text-soft)]">Pemilik: {String(account.account_holder_name || "—")} · Kode: {String(account.account_code || "—")}</p></div>)}</div> : <p className="text-sm text-[var(--text-soft)]">Belum ada rekening yang ditautkan.</p>}
                  {(unit.bank_name || unit.bank_account || unit.bank_holder) && <div className="mt-3 border-t border-[var(--border-soft)] pt-3"><p className="mb-2 text-xs font-semibold text-[var(--text-soft)]">Data rekening legacy</p><div className="grid gap-x-5 sm:grid-cols-2"><Info label="Bank" value={unit.bank_name} /><Info label="Nomor rekening" value={unit.bank_account} /><Info label="Atas nama" value={unit.bank_holder} /></div></div>}
                </div>
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-[var(--fg)]">Metode pembayaran</h3>
                  {unit.payment_methods?.length ? <div className="space-y-2">{unit.payment_methods.map((method, index) => <div key={String(method.id ?? index)} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-soft)] p-3"><div><p className="font-medium text-[var(--fg)]">{String(method.name || "Metode pembayaran")}</p><p className="mt-1 text-xs text-[var(--text-soft)]">{[method.type, method.code].filter(Boolean).join(" · ")}</p></div><StatusPill status={method.is_active ? "active" : "inactive"} size="xs" /></div>)}</div> : <p className="text-sm text-[var(--text-soft)]">Belum ada metode pembayaran yang ditautkan.</p>}
                </div>
              </div>
            </Section>

            <Section icon={<Clock3 size={20} />} title="Riwayat Data" description="Informasi pencatatan dan perubahan terakhir.">
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Didaftarkan" value={formatUnitDate(unit.created_at)} />
                <Info label="Terakhir diperbarui" value={formatUnitDate(unit.updated_at)} />
                <Info label="Company nonaktif sejak" value={formatUnitDate(unit.company_deactivated_at)} />
              </div>
            </Section>
          </>
        )}
      </div>
    </AdminGuard>
  );
}
