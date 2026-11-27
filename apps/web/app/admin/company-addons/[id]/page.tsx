"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarClock,
  CircleDollarSign,
  Puzzle,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import AdminGuard from "../../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import { getCompanyAddon } from "../services/company-addon.service";
import type { CompanyAddon } from "../types/company-addon.types";
import {
  addonCycleLabel,
  formatAddonAmount,
  formatAddonDate,
} from "../utils/company-addon-format";

function Info({ label, value }: { label: string; value: unknown }) {
  const text = value == null || value === "" ? "Belum tercatat" : String(value);
  return (
    <div className="min-w-0 border-b border-[var(--border-soft)] py-3 last:border-b-0">
      <p className="text-xs font-medium text-[var(--text-soft)]">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-[var(--fg)]">{text}</p>
    </div>
  );
}

function DetailCard({
  icon: Icon,
  title,
  description,
  children,
  className = "",
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <GlassCard className={`h-full p-5 sm:p-6 ${className}`}>
      <div className="mb-3 flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          <Icon size={20} />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-[var(--fg)]">{title}</h2>
          <p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">{description}</p>
        </div>
      </div>
      <div className="grid gap-x-8 sm:grid-cols-2">{children}</div>
    </GlassCard>
  );
}

export default function CompanyAddonDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [addon, setAddon] = useState<CompanyAddon | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    getCompanyAddon(params.id)
      .then((data) => {
        if (mounted) setAddon(data);
      })
      .catch((cause) => {
        if (mounted) {
          setError(cause instanceof Error ? cause.message : "Detail Add-on gagal dimuat.");
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [params.id]);

  return (
    <AdminGuard>
      <div className="space-y-6">
        <PageHeader
          title="Detail"
          highlight={addon?.addon_name || "Add-on Company"}
          subtitle="Informasi Add-on, langganan, perusahaan, dan penanggung jawabnya."
          icon={Puzzle}
          actions={
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={() => router.push("/admin/company-addons")}
            >
              Kembali
            </ActionButton>
          }
        />

        {loading ? (
          <div className="rounded-3xl border border-slate-200 bg-white/60 p-16 text-center text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
            Memuat detail Add-on…
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200"
          >
            {error}
          </div>
        ) : addon ? (
          <div className="grid gap-5 xl:grid-cols-2">
            <DetailCard
              icon={Puzzle}
              title="Pemasangan Add-on"
              description="Identitas fitur tambahan yang terpasang."
            >
              <Info label="Nama Add-on" value={addon.addon_name} />
              <Info label="Kode Add-on" value={addon.addon_code} />
              <Info label="Status Add-on" value={addon.is_active ? "Aktif" : "Nonaktif"} />
              <Info label="Keterangan" value={addon.addon_description} />
            </DetailCard>

            <DetailCard
              icon={CalendarClock}
              title="Langganan"
              description="Paket, biaya, dan jadwal pembayaran Add-on."
            >
              <Info label="Periode paket" value={addonCycleLabel(addon.subscription_billing_cycle)} />
              <Info
                label={addon.amount_from_current_price ? "Harga master saat ini" : "Nilai paket tersimpan"}
                value={formatAddonAmount(addon.subscription_amount ?? addon.current_master_price)}
              />
              <Info label="Aktif sejak" value={formatAddonDate(addon.subscription_started_at)} />
              <Info label="Jatuh tempo" value={formatAddonDate(addon.payment_due_at)} />
              <Info label="Dinonaktifkan sejak" value={formatAddonDate(addon.deactivated_at)} />
              <Info label="Pemasangan dibuat" value={formatAddonDate(addon.created_at)} />
            </DetailCard>

            <DetailCard
              icon={Building2}
              title="Informasi Perusahaan"
              description="Company yang memiliki pemasangan Add-on ini."
            >
              <Info label="Nama Company" value={addon.company_name} />
              <Info label="Bentuk Badan Usaha" value={addon.company_type} />
              <Info label="Status Company" value={addon.company_is_active ? "Aktif" : "Nonaktif"} />
              <Info label="ID Company" value={addon.company_id} />
            </DetailCard>

            <DetailCard
              icon={UserRound}
              title="Pemilik / Penanggung Jawab"
              description="Akun pengguna yang tercatat sebagai pemilik atau penanggung jawab Company."
            >
              <Info label="Nama" value={addon.responsible_user_name} />
              <Info label="Email" value={addon.responsible_user_email} />
              <Info label="Nomor HP" value={addon.responsible_user_phone} />
              <Info
                label="Status akun"
                value={addon.responsible_user_id ? "Terhubung ke Company" : "Belum terhubung"}
              />
            </DetailCard>

            <DetailCard
              icon={CircleDollarSign}
              title="Dampak Pengelolaan"
              description="Informasi dampak status Add-on terhadap layanan Company."
              className="xl:col-span-2"
            >
              <div className="flex items-start gap-3 py-3 sm:col-span-2">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                  <BadgeCheck size={17} />
                </span>
                <p className="text-sm leading-6 text-[var(--text-soft)]">
                  Penonaktifan Add-on hanya membatasi fitur tambahan ini. Company dan data operasionalnya tetap tersedia. Penghapusan permanen mengikuti masa retensi Add-on yang diatur Super Admin.
                </p>
              </div>
            </DetailCard>
          </div>
        ) : null}
      </div>
    </AdminGuard>
  );
}
