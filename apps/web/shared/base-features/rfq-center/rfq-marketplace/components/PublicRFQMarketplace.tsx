
//================================================================================
//apps\web\shared\base-features\rfq-center\rfq-marketplace\components\PublicRFQMarketplace.tsx
//================================================================================

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, CalendarClock, ClipboardList, FileText, Globe2, LockKeyhole, MapPin, Package, Search, ShieldCheck, Store } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import GlassCard from "@/components/ui/cards/GlassCard";
import { usePublicRFQMarketplace } from "../hooks/usePublicRFQMarketplace";
import { dateLabel, fileHref, moneyLabel, ownerLogoHref, unitLogoHref } from "../utils/rfq-marketplace.utils";

type RFQ = Record<string, any>;
const typeOptions = [
  { label: "Semua jenis", value: "all" },
  { label: "Barang", value: "barang" },
  { label: "Jasa", value: "jasa" },
  { label: "Barang & Jasa", value: "both" },
];
export default function PublicRFQMarketplace() {
  const { rfqs, followedRfqIds, loading, error, loginRequired, accessDenied } = usePublicRFQMarketplace();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");

  const unFollowedRFQs = useMemo(() => {
    const followed = new Set(followedRfqIds);
    // Followed RFQs disappear only while they are actionable. Keep awards and
    // ongoing work visible as public procurement history/progress.
    return rfqs.filter((rfq) => Boolean(rfq.execution_status) || !followed.has(String(rfq.id)));
  }, [rfqs, followedRfqIds]);

  const visibleRFQs = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("id-ID");
    return unFollowedRFQs.filter((rfq) => {
      const matchesText = !normalized || [rfq.internal_reference, rfq.title, rfq.scope, rfq.city_name, rfq.province_name]
        .some((value) => String(value ?? "").toLocaleLowerCase("id-ID").includes(normalized));
      return matchesText && (type === "all" || rfq.procurement_type === type);
    });
  }, [unFollowedRFQs, query, type]);

  const actionableRFQs = unFollowedRFQs.filter((rfq) => !rfq.execution_status);
  const ongoingJobs = unFollowedRFQs.filter((rfq) => rfq.execution_status && rfq.execution_status !== "COMPLETED");
  const recentlyCompletedJobs = unFollowedRFQs.filter((rfq) => rfq.execution_status === "COMPLETED");
  const nearestDeadline = [...actionableRFQs]
    .sort((a, b) => new Date(a.submission_deadline).getTime() - new Date(b.submission_deadline).getTime())[0];

  return (
    <main className="space-y-6 pb-16 text-[var(--fg)] sm:space-y-7">
      <PageHeader
        title="RFQ Marketplace"
        subtitle="Jelajahi RFQ terbuka dan undangan tertutup yang dikirim khusus ke akun Company atau Tenant Anda."
        badge="Marketplace · Pengadaan"
        icon={<Globe2 size={28} strokeWidth={2} />}
        gradient
        className="!mb-0"
        actions={<Link href="/products"><ActionButton variant="outline" icon={<ArrowLeft size={16} />} className="!rounded-xl">Kembali ke Produk</ActionButton></Link>}
      />

      {loginRequired ? (
        <GlassCard className="!rounded-3xl !p-8 text-center sm:!p-12">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><ShieldCheck size={25} /></span>
          <h2 className="mt-4 text-lg font-extrabold">Masuk untuk melihat RFQ</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--text-soft)]">Masuk menggunakan akun Company dengan role OWNER atau Tenant dengan role SELLER untuk melihat RFQ dan mengajukan penawaran.</p>
          <Link href="/login?redirect=%2Frfq-center" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-white transition hover:opacity-90">
            Masuk ke akun <ArrowRight size={16} />
          </Link>
        </GlassCard>
      ) : accessDenied ? (
        <GlassCard className="!rounded-3xl !p-8 text-center sm:!p-12">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-500/10 text-amber-600"><ShieldCheck size={25} /></span>
          <h2 className="mt-4 text-lg font-extrabold">RFQ Center khusus Company dan Tenant</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--text-soft)]">Akses marketplace RFQ tersedia untuk pemilik Company dan akun Seller Tenant yang memiliki role aktif.</p>
          <Link href="/products" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-white transition hover:opacity-90">
            Kembali ke Produk <ArrowRight size={16} />
          </Link>
        </GlassCard>
      ) : (
      <>
      <section className="grid gap-3 sm:grid-cols-3" aria-label="Ringkasan RFQ publik">
        <GlassCard className="!p-4 sm:!p-5"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><FileText size={20} /></span><div><p className="text-xs font-semibold text-[var(--text-soft)]">RFQ untuk diikuti</p><p className="mt-0.5 text-2xl font-extrabold">{loading ? "—" : actionableRFQs.length}</p></div></div><p className="mt-3 text-xs text-[var(--text-soft)]">{nearestDeadline ? `Tenggat terdekat ${dateLabel(nearestDeadline.submission_deadline)}.` : "Tidak ada RFQ yang sedang menerima penawaran."}</p></GlassCard>
        <GlassCard className="!p-4 sm:!p-5"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-500/10 text-amber-600"><CalendarClock size={20} /></span><div><p className="text-xs font-semibold text-[var(--text-soft)]">Pekerjaan berjalan</p><p className="mt-0.5 text-2xl font-extrabold">{loading ? "—" : ongoingJobs.length}</p></div></div><p className="mt-3 text-xs text-[var(--text-soft)]">Pantau tahap dan target penyelesaian dari detail RFQ.</p></GlassCard>
        <GlassCard className="!p-4 sm:!p-5"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600"><Package size={20} /></span><div><p className="text-xs font-semibold text-[var(--text-soft)]">Selesai bulan terakhir</p><p className="mt-0.5 text-2xl font-extrabold">{loading ? "—" : recentlyCompletedJobs.length}</p></div></div><p className="mt-3 text-xs text-[var(--text-soft)]">Riwayat pekerjaan tetap tersedia selama satu bulan.</p></GlassCard>
      </section>

        <GlassCard className="!overflow-visible !rounded-3xl !p-4 sm:!p-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-base font-extrabold">RFQ dan pekerjaan marketplace</h2><p className="mt-1 text-xs text-[var(--text-soft)]">RFQ terbuka/undangan untuk akun Anda, pekerjaan yang sedang berjalan, serta pekerjaan selesai dalam satu bulan terakhir.</p></div><StatusPill color="blue" label={`${visibleRFQs.length} data`} size="xs" /></div>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(220px,.7fr)]">
          <SearchInput label="Cari RFQ" value={query} onChange={setQuery} placeholder="Judul, nomor RFQ, atau lokasi..." className="!mb-0" aria-label="Cari RFQ marketplace" />
          <SearchableSelect label="Jenis pengadaan" options={typeOptions} value={type} onChange={setType} placeholder="Pilih jenis" containerClassName="!mb-0" />
        </div>
      </GlassCard>

      {error ? (
        <GlassCard className="!rounded-3xl !p-8 text-center"><h3 className="font-bold">Daftar RFQ belum dapat dimuat</h3><p className="mt-1 text-sm text-[var(--text-soft)]">{error}</p></GlassCard>
      ) : loading ? (
        <GlassCard className="!rounded-3xl !p-8 text-center text-sm text-[var(--text-soft)]">Memuat RFQ dan progres pekerjaan...</GlassCard>
      ) : visibleRFQs.length === 0 ? (
        <GlassCard className="!rounded-3xl !p-10 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--text-soft)]"><Search size={23} /></span><h3 className="mt-4 font-bold">{unFollowedRFQs.length ? "Belum ada RFQ yang cocok" : "Semua RFQ tersedia sudah Anda ikuti"}</h3><p className="mt-1 text-sm text-[var(--text-soft)]">{unFollowedRFQs.length ? "Ubah pencarian atau periksa kembali nanti untuk permintaan baru." : "RFQ yang sudah diikuti dapat Anda lanjutkan dari menu Penawaran di dashboard Company atau Tenant."}</p></GlassCard>
      ) : (
        <section className="space-y-3" aria-label="Daftar RFQ yang menerima penawaran">
          {visibleRFQs.map((rfq) => {
            const kind = rfq.procurement_type === "both" ? "Barang & jasa" : rfq.procurement_type === "jasa" ? "Jasa" : "Barang";
            const method = rfq.procurement_method === "tender" ? "Tender" : "Negosiasi";
            const hasExecution = Boolean(rfq.execution_status);
            const isCompleted = rfq.execution_status === "COMPLETED";
            return (
              <Link key={rfq.id} href={`/rfq-center/${rfq.id}`} className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
                <GlassCard hover className="!rounded-3xl !p-0 group-hover:border-[var(--brand-primary)]/30">
                  <div className="flex flex-col gap-4 p-4 sm:grid sm:grid-cols-[160px_minmax(0,1fr)] sm:items-stretch sm:p-5 lg:grid-cols-[190px_minmax(0,1fr)] lg:p-6">
                    <div className="relative aspect-[16/8] overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-gradient-to-br from-[var(--brand-primary-soft)] to-[var(--surface-soft)] sm:aspect-auto sm:min-h-[190px]">
                      {rfq.cover_image_url ? (
                        <img src={fileHref(String(rfq.cover_image_url))} alt={rfq.cover_image_name || `Foto referensi ${rfq.title}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                      ) : (
                        <div className="absolute inset-0 grid place-items-center text-[var(--brand-primary)]"><Package size={38} strokeWidth={1.4} /><span className="absolute bottom-3 text-[10px] font-semibold tracking-wide text-[var(--text-soft)]">RFQ {rfq.procurement_type === "jasa" ? "JASA" : "BARANG"}</span></div>
                      )}
                      {rfq.cover_image_url && <span className="absolute bottom-2 left-2 rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">Foto referensi</span>}
                    </div>
                      <div className="flex min-w-0 flex-col gap-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="flex min-w-0 gap-3 sm:gap-4">
                        <div className="min-w-0">
                          <div className="mb-1.5 flex min-w-0 items-center gap-2">
                            <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--brand-primary)]">
                              {rfq.owner_logo_url ? <img src={ownerLogoHref(rfq.owner_logo_url, rfq.owner_type)} alt="" className="h-full w-full object-cover" /> : rfq.owner_type === "TENANT" ? <Store size={14} /> : <Building2 size={14} />}
                            </span>
                            <span className="truncate text-xs font-bold">{rfq.owner_name || "Penyelenggara RFQ"}</span>
                            <StatusPill color="gray" label={rfq.owner_type === "TENANT" ? "Tenant" : "Company"} size="xs" />
                          </div>
                          {rfq.requesting_unit_name && (
                            <div className="mb-2 flex min-w-0 items-center gap-1.5 pl-1 text-[11px] text-[var(--text-soft)]">
                              <span className="shrink-0">Unit Usaha</span>
                              <span className="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-md border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--brand-primary)]">
                                {rfq.requesting_unit_logo ? <img src={unitLogoHref(rfq.requesting_unit_logo)} alt="" className="h-full w-full object-cover" /> : <Building2 size={12} />}
                              </span>
                              <strong className="truncate font-bold text-[var(--brand-primary)]">{rfq.requesting_unit_name}</strong>
                            </div>
                          )}
                          <div className="mb-1.5 flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-bold tracking-wide text-[var(--brand-primary)]">{rfq.internal_reference}</span>
                            <span className="h-1 w-1 rounded-full bg-[var(--text-soft)]/50" />
                            <span className="text-[11px] text-[var(--text-soft)]">Dipublikasikan {dateLabel(rfq.published_at)}</span>
                          </div>
                          <h3 className="text-base font-bold leading-snug transition-colors group-hover:text-[var(--brand-primary)] sm:text-lg">{rfq.title}</h3>
                          <p className="mt-1 line-clamp-2 max-w-3xl text-sm leading-6 text-[var(--text-soft)]">{rfq.scope}</p>
                        </div>
                      </div>
                      <StatusPill color={hasExecution ? (isCompleted ? "green" : "blue") : rfq.rfq_type === "tertutup" ? "amber" : "blue"} label={hasExecution ? (isCompleted ? "Pekerjaan selesai" : "Dalam pelaksanaan") : rfq.rfq_type === "tertutup" ? "Undangan tertutup" : "Terbuka untuk penawaran"} icon={hasExecution ? <ClipboardList size={13} /> : rfq.rfq_type === "tertutup" ? <LockKeyhole size={13} /> : <Globe2 size={13} />} size="sm" className="self-start" />
                    </div>
                    <div className="grid gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/55 p-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-2">
                      <div className="flex items-center gap-2.5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--card)] text-[var(--brand-primary)]"><Package size={15} /></span><div><p className="text-[10px] font-medium uppercase tracking-wide text-[var(--text-soft)]">Jenis</p><p className="text-xs font-semibold">{kind}</p></div></div>
                      <div className="flex items-center gap-2.5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--card)] text-[var(--brand-primary)]"><ClipboardList size={15} /></span><div><p className="text-[10px] font-medium uppercase tracking-wide text-[var(--text-soft)]">Metode</p><p className="text-xs font-semibold">{method}</p></div></div>
                      <div className="flex items-center gap-2.5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--card)] text-[var(--brand-primary)]"><MapPin size={15} /></span><div><p className="text-[10px] font-medium uppercase tracking-wide text-[var(--text-soft)]">Lokasi</p><p className="truncate text-xs font-semibold">{[rfq.city_name, rfq.province_name].filter(Boolean).join(", ") || "Indonesia"}</p></div></div>
                      {hasExecution ? <div className="flex items-center gap-2.5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--card)] text-rose-500"><CalendarClock size={15} /></span><div><p className="text-[10px] font-medium uppercase tracking-wide text-[var(--text-soft)]">{isCompleted ? "Selesai pada" : "Target selesai"}</p><p className="text-xs font-semibold">{dateLabel(isCompleted ? rfq.execution_completed_at : rfq.execution_target_end_date)}</p></div></div> : <div className="flex items-center gap-2.5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--card)] text-rose-500"><CalendarClock size={15} /></span><div><p className="text-[10px] font-medium uppercase tracking-wide text-[var(--text-soft)]">Batas penawaran</p><p className="text-xs font-semibold">{dateLabel(rfq.submission_deadline)}</p></div></div>}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-3">
                      {hasExecution ? <p className="text-xs text-[var(--text-soft)]">Pelaksana: <strong className="text-[var(--fg)]">{rfq.executor_name}</strong> · Nilai SPK <strong className="text-[var(--fg)]">{moneyLabel(rfq.execution_grand_total)}</strong></p> : <p className="text-xs text-[var(--text-soft)]">Anggaran indikatif: <strong className="text-[var(--fg)]">{moneyLabel(rfq.estimated_budget)}</strong> · {rfq.item_count ?? 0} item</p>}
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-primary)]">{hasExecution ? "Lihat detail dan progres" : "Tinjau & ajukan penawaran"} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" /></span>
                    </div>
                    </div>
                  </div>
                </GlassCard>
              </Link>
            );
          })}
        </section>
      )}
      <div className="flex items-start gap-3 rounded-2xl border border-sky-500/15 bg-sky-500/5 px-4 py-3.5 text-xs leading-5 text-[var(--text-soft)]"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-sky-600" /><p>Penawaran hanya dapat dilihat pemilik RFQ. Informasi harga dari supplier lain tidak ditampilkan.</p></div>
      </>
      )}
    </main>
  );
}
