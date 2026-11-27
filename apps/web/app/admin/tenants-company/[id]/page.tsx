//=================================================
//apps\web\app\admin\tenants-company\[id]\page.tsx
//=================================================
"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, Building2, CalendarClock, MapPin, Store, UserRound } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import AdminGuard from "../../adminGuard";
import { getTenantCompanyDetail } from "../services/tenantsCompany.service";
import type { TenantCompany } from "../types/tenantsCompany.types";
import TenantsCompanyStatus from "../components/TenantsCompanyStatus";
import { formatCompanySubscriptionAmount, formatCompanySubscriptionDate, getCompanyBillingCycleLabel } from "../company-subscription-format";

function DetailItem({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div className="border-b border-[var(--border-soft)] py-3">
      <p className="text-xs text-[var(--text-soft)]">{label}</p>
      <div className="mt-1 break-words text-sm font-medium text-[var(--fg)]">{value || "—"}</div>
    </div>
  );
}

export default function TenantCompanyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [company, setCompany] = useState<TenantCompany | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedBusinessIds, setExpandedBusinessIds] = useState<Set<string>>(new Set());

  const businessGroups = useMemo(() => {
    const groups = new Map<string, { id: string; name: string; units: NonNullable<TenantCompany["units"]> }>();
    for (const unit of company?.units ?? []) {
      const name = unit.bidang_usaha?.trim() || "Bidang usaha belum tercatat";
      const id = unit.bidang_usaha_id || `name:${name.toLocaleLowerCase("id-ID")}`;
      const group = groups.get(id) ?? { id, name, units: [] };
      group.units.push(unit);
      groups.set(id, group);
    }
    return [...groups.values()].sort((left, right) => left.name.localeCompare(right.name, "id-ID"));
  }, [company?.units]);

  const toggleBusinessGroup = (groupId: string) => {
    setExpandedBusinessIds((current) => {
      const next = new Set(current);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  };

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    getTenantCompanyDetail(id)
      .then((result) => { if (current) setCompany(result); })
      .catch((reason: unknown) => {
        if (current) setError(reason instanceof Error ? reason.message : "Gagal memuat detail company.");
      })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [id]);

  return (
    <AdminGuard>
      <div className="space-y-6">
        <PageHeader
          title="Detail"
          highlight={company?.nama_perusahaan || "Tenant Company"}
          subtitle="Informasi perusahaan, pemilik, wilayah, dan unit usaha."
          icon={Building2}
          actions={<ActionButton variant="secondary" size="sm" onClick={() => router.push("/admin/tenants-company")}><ArrowLeft size={15} className="mr-1.5" />Kembali</ActionButton>}
        />

        {loading ? (
          <GlassCard className="p-12 text-center text-sm text-[var(--text-soft)]">Memuat detail company…</GlassCard>
        ) : error || !company ? (
          <EmptyState variant="dashed" title="Detail Company Tidak Tersedia" description={error || "Company tidak ditemukan."} />
        ) : (
          <>
            <GlassCard className="p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Building2 size={20} /></span>
                <div><h2 className="text-base font-semibold text-[var(--fg)]">Identitas Company</h2><p className="text-xs text-[var(--text-soft)]">Profil dan kontak perusahaan</p></div>
              </div>
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                <DetailItem label="Nama perusahaan" value={company.nama_perusahaan} />
                <DetailItem label="Jenis perusahaan" value={company.company_type} />
                <DetailItem label="Status" value={<TenantsCompanyStatus status={company.status} />} />
                {company.status === "Tidak Aktif" && <DetailItem label="Nonaktif sejak" value={company.deactivated_at ? new Date(company.deactivated_at).toLocaleDateString("id-ID", { dateStyle: "long" }) : "Belum tercatat"} />}
                <DetailItem label="Email perusahaan" value={company.email_perusahaan || company.email} />
                <DetailItem label="Telepon perusahaan" value={company.telepon_perusahaan} />
                <DetailItem label="Tagline" value={company.tagline} />
              </div>
            </GlassCard>

            <GlassCard className="p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><CalendarClock size={20} /></span>
                <div><h2 className="text-base font-semibold text-[var(--fg)]">Langganan Company</h2><p className="text-xs text-[var(--text-soft)]">Periode paket, biaya, dan jadwal pembayaran</p></div>
              </div>
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                <DetailItem label="Periode paket" value={getCompanyBillingCycleLabel(company.subscription_billing_cycle)} />
                <DetailItem label={company.amount_from_current_price ? "Harga master saat ini" : "Nilai paket tersimpan"} value={formatCompanySubscriptionAmount(company.subscription_amount)} />
                <DetailItem label="Aktif sejak" value={formatCompanySubscriptionDate(company.subscription_started_at)} />
                <DetailItem label="Jatuh tempo" value={formatCompanySubscriptionDate(company.payment_due_at)} />
                <DetailItem label="Pemasangan dibuat" value={formatCompanySubscriptionDate(company.created_at)} />
                {company.status === "Tidak Aktif" && <DetailItem label="Dinonaktifkan sejak" value={formatCompanySubscriptionDate(company.deactivated_at)} />}
              </div>
              {company.amount_from_current_price && <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">Biaya company lama belum tersimpan sebagai snapshot. Angka yang ditampilkan memakai harga master saat ini.</p>}
            </GlassCard>

            <GlassCard className="p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><UserRound size={20} /></span>
                <div><h2 className="text-base font-semibold text-[var(--fg)]">Pemilik Akun</h2><p className="text-xs text-[var(--text-soft)]">Kontak akun yang terhubung ke company</p></div>
              </div>
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                <DetailItem label="Nama pemilik" value={company.nama_pemilik} />
                <DetailItem label="Email akun" value={company.email_pemilik} />
                <DetailItem label="Nomor HP akun" value={company.no_hp_pemilik} />
              </div>
            </GlassCard>

            <GlassCard className="p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><MapPin size={20} /></span>
                <div><h2 className="text-base font-semibold text-[var(--fg)]">Alamat & Wilayah</h2><p className="text-xs text-[var(--text-soft)]">Lokasi yang tercatat pada profil company</p></div>
              </div>
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                <DetailItem label="Provinsi" value={company.provinsi} />
                <DetailItem label="Kota / Kabupaten" value={company.kabupaten} />
                <DetailItem label="Kecamatan" value={company.kecamatan} />
                <DetailItem label="Desa / Kelurahan" value={company.desa} />
                <DetailItem label="Kode pos" value={company.postal_code} />
                <DetailItem label="Alamat" value={company.alamat_perusahaan} />
              </div>
            </GlassCard>

            <section className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Store size={18} /></span>
                <div><h2 className="text-base font-semibold text-[var(--fg)]">Bidang Usaha & Unit</h2><p className="text-xs text-[var(--text-soft)]">{businessGroups.length} bidang usaha · {company.units?.length || 0} unit terdaftar</p></div>
              </div>
              {company.units?.length ? (
                <div className="space-y-3">
                  {businessGroups.map((group, groupIndex) => {
                    const canExpand = group.units.length > 1;
                    const expanded = !canExpand || expandedBusinessIds.has(group.id);
                    return (
                      <GlassCard key={group.id} className="p-0">
                        <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-sm font-semibold text-[var(--brand-primary)]">{groupIndex + 1}</span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-[var(--fg)]">{group.name}</p>
                            <p className="mt-0.5 text-xs text-[var(--text-soft)]">{group.units.length} unit usaha</p>
                          </div>
                          {canExpand && (
                            <IconAction
                              variant="chevron-down"
                              size="sm"
                              title={expanded ? "Tutup unit usaha" : "Buka unit usaha"}
                              aria-expanded={expanded}
                              onClick={() => toggleBusinessGroup(group.id)}
                              className={`shrink-0 transition-transform ${expanded ? "rotate-0" : "-rotate-90"}`}
                            />
                          )}
                        </div>
                        {expanded && (
                          <div className="space-y-3 border-t border-[var(--border-soft)] px-4 py-4 sm:px-5">
                            {group.units.map((unit) => (
                              <article key={unit.id} className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-3 sm:p-4">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-semibold text-[var(--fg)]">{unit.nama || "Unit tanpa nama"}</p>
                                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${unit.is_active ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"}`}>{unit.is_active ? "Aktif" : "Tidak Aktif"}</span>
                                </div>
                                {unit.alamat && <p className="mt-1 text-sm text-[var(--text-soft)]">{unit.alamat}</p>}
                                <div className="mt-2 grid gap-x-6 sm:grid-cols-2 xl:grid-cols-4">
                                  <DetailItem label="Paket unit" value={getCompanyBillingCycleLabel(unit.subscription_billing_cycle)} />
                                  <DetailItem label={unit.amount_from_current_price ? "Harga master saat ini" : "Biaya unit"} value={formatCompanySubscriptionAmount(unit.subscription_amount)} />
                                  <DetailItem label="Aktif sejak" value={formatCompanySubscriptionDate(unit.subscription_started_at)} />
                                  <DetailItem label="Jatuh tempo" value={formatCompanySubscriptionDate(unit.payment_due_at)} />
                                </div>
                                {unit.amount_from_current_price && <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">Biaya unit lama belum tersimpan sebagai snapshot; yang tampil adalah harga master saat ini.</p>}
                              </article>
                            ))}
                          </div>
                        )}
                      </GlassCard>
                    );
                  })}
                </div>
              ) : (
                <GlassCard className="p-5 text-sm text-[var(--text-soft)]">Belum ada unit usaha terdaftar.</GlassCard>
              )}
            </section>
          </>
        )}
      </div>
    </AdminGuard>
  );
}
