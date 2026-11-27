"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarClock,
  Check,
  Clock3,
  RotateCcw,
  Save,
  Store,
} from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import Drawer from "@/components/Drawer";
import PageHeader from "@/components/ui/common/PageHeader";
import TextInput from "@/components/ui/forms/TextInput";
import useOnboardingPaymentSettings from "../hooks/useOnboardingPaymentSettings";
import type { LifecycleSettingKey } from "../types/onboarding-payment-settings.types";

type Policy = {
  key: LifecycleSettingKey;
  group: "Pembayaran" | "Retensi data";
  title: string;
  description: string;
  startLabel: string;
  consequence: string;
  unit: "hari" | "bulan";
  maxDuration: number;
  minDuration?: number;
  Icon: typeof CalendarClock;
};

const policies: Policy[] = [
  {
    key: "payment_expiry_days",
    group: "Pembayaran",
    title: "Batas pembayaran onboarding Company",
    description: "Batas waktu pembayaran setelah dokumen pemilik Company disetujui.",
    startLabel: "Dihitung sejak verifikasi dokumen Company disetujui",
    consequence: "Pengajuan Company yang melewati tenggat pembayaran akan dihapus otomatis dan pemohon perlu memulai pengajuan kembali.",
    unit: "hari",
    maxDuration: 3650,
    Icon: CalendarClock,
  },
  {
    key: "tenant_payment_expiry_days",
    group: "Pembayaran",
    title: "Batas pembayaran onboarding Tenant",
    description: "Batas waktu pembayaran paket Tenant sejak invoice onboarding dibuat.",
    startLabel: "Dihitung sejak pengajuan Tenant masuk ke tahap pembayaran",
    consequence: "Jika pembayaran tidak dilakukan sampai tenggat, pengajuan dan invoice yang belum dibayar ditutup otomatis. Pemohon dapat mengajukan kembali.",
    unit: "hari",
    maxDuration: 3650,
    Icon: Store,
  },
  {
    key: "company_payment_grace_days",
    group: "Pembayaran",
    title: "Toleransi pembayaran Company",
    description: "Masa aktif tambahan untuk tagihan langganan Company setelah tanggal jatuh tempo.",
    startLabel: "Dihitung setelah tanggal jatuh tempo langganan Company",
    consequence: "Jika tagihan belum dibayar sampai tanggal jatuh tempo ditambah toleransi, Company dinonaktifkan otomatis. Unit di bawahnya ikut nonaktif; akun pengguna tetap dapat digunakan.",
    unit: "hari",
    maxDuration: 3650,
    minDuration: 0,
    Icon: Building2,
  },
  {
    key: "unit_payment_grace_days",
    group: "Pembayaran",
    title: "Toleransi pembayaran unit usaha",
    description: "Masa aktif tambahan untuk tagihan langganan setiap unit usaha setelah tanggal jatuh tempo unit tersebut.",
    startLabel: "Dihitung setelah tanggal jatuh tempo langganan unit usaha",
    consequence: "Jika tagihan unit belum dibayar sampai tanggal jatuh tempo ditambah toleransi, hanya unit tersebut yang dinonaktifkan. Company dan unit lain tetap aktif.",
    unit: "hari",
    maxDuration: 3650,
    minDuration: 0,
    Icon: Building2,
  },
  {
    key: "tenant_payment_grace_days",
    group: "Pembayaran",
    title: "Toleransi pembayaran tenant",
    description: "Masa aktif tambahan untuk tagihan langganan tenant setelah tanggal jatuh tempo tenant tersebut.",
    startLabel: "Dihitung setelah tanggal jatuh tempo langganan tenant",
    consequence: "Jika tagihan tenant belum dibayar sampai tanggal jatuh tempo ditambah toleransi, tenant dinonaktifkan otomatis. Akun pemilik tetap dapat digunakan.",
    unit: "hari",
    maxDuration: 3650,
    minDuration: 0,
    Icon: Store,
  },
  {
    key: "addon_payment_grace_days",
    group: "Pembayaran",
    title: "Toleransi pembayaran Add-on",
    description: "Masa aktif tambahan untuk langganan Add-on Company setelah jatuh tempo.",
    startLabel: "Dihitung setelah tanggal jatuh tempo Add-on",
    consequence: "Jika tagihan Add-on melewati masa toleransi, Add-on dinonaktifkan otomatis. Company dan unit usaha tetap aktif.",
    unit: "hari",
    maxDuration: 3650,
    minDuration: 0,
    Icon: Building2,
  },
  {
    key: "inactive_company_retention_months",
    group: "Retensi data",
    title: "Retensi company tidak aktif",
    description: "Masa penyimpanan data Company setelah dinonaktifkan; penghapusan menunggu retensi unit tersisa.",
    startLabel: "Dihitung sejak company dinonaktifkan",
    consequence: "Company baru dihapus setelah masa retensi Company dan seluruh unit yang tersisa terpenuhi. Unit mengikuti aturan retensinya sendiri; akun pengguna tetap dipertahankan.",
    unit: "bulan",
    maxDuration: 120,
    Icon: Building2,
  },
  {
    key: "inactive_unit_retention_months",
    group: "Retensi data",
    title: "Retensi unit usaha nonaktif",
    description: "Masa penyimpanan data setiap unit setelah dinonaktifkan, termasuk saat Company dinonaktifkan.",
    startLabel: "Dihitung sejak unit usaha dinonaktifkan",
    consequence: "Hanya data unit tersebut yang dihapus permanen. Company dan unit lain tetap ada; penghapusan Company menunggu retensi unit yang tersisa.",
    unit: "bulan",
    maxDuration: 120,
    Icon: Building2,
  },
  {
    key: "inactive_tenant_retention_months",
    group: "Retensi data",
    title: "Retensi tenant tidak aktif",
    description: "Lama penyimpanan data tenant setelah tenant dinonaktifkan.",
    startLabel: "Dihitung sejak tenant dinonaktifkan",
    consequence: "Data tenant akan dihapus permanen; akun pemilik dan karyawan tetap dipertahankan.",
    unit: "bulan",
    maxDuration: 120,
    Icon: Store,
  },
  {
    key: "inactive_addon_retention_months",
    group: "Retensi data",
    title: "Retensi Add-on nonaktif",
    description: "Masa penyimpanan pemasangan Add-on setelah Add-on dinonaktifkan.",
    startLabel: "Dihitung sejak Add-on dinonaktifkan",
    consequence: "Setelah masa retensi, pemasangan Add-on dihapus otomatis. Data modul mengikuti aturan pembersihan khusus modul agar data Company lain tidak ikut terhapus.",
    unit: "bulan",
    maxDuration: 120,
    Icon: Building2,
  },
];

type PolicyRow = Policy & { duration: number | null };

export default function OnboardingPaymentSettingsPage() {
  const router = useRouter();
  const lifecycle = useOnboardingPaymentSettings();
  const [activeKey, setActiveKey] = useState<LifecycleSettingKey | null>(null);
  const [durationInput, setDurationInput] = useState("");
  const [confirmSave, setConfirmSave] = useState(false);

  const activePolicy = policies.find((policy) => policy.key === activeKey) ?? null;
  const ActivePolicyIcon = activePolicy?.Icon;
  const currentDuration = activeKey ? lifecycle.settings?.[activeKey] ?? null : null;
  const duration = Number(durationInput);
  const valid = durationInput.trim() !== "" && Number.isInteger(duration) && duration >= (activePolicy?.minDuration ?? 1) && duration <= (activePolicy?.maxDuration ?? 0);
  const dirty = durationInput !== (currentDuration == null ? "" : String(currentDuration));

  useEffect(() => {
    setDurationInput(currentDuration == null ? "" : String(currentDuration));
  }, [activeKey, currentDuration]);

  const rows = useMemo<PolicyRow[]>(() => policies.map((policy) => ({
    ...policy,
    duration: lifecycle.settings?.[policy.key] ?? null,
  })), [lifecycle.settings]);

  const columns: DataTableColumn<PolicyRow>[] = [
    {
      key: "number",
      label: "No.",
      width: 58,
      align: "center",
      render: (_row, index) => <span className="text-xs font-semibold text-[var(--text-soft)]">{index + 1}</span>,
    },
    {
      key: "title",
      label: "Kebijakan",
      render: (row) => {
        const Icon = row.Icon;
        return (
          <div className="flex items-center gap-3 py-1">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Icon size={17} /></span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[var(--fg)]">{row.title}</span>
              <span className="mt-0.5 block text-xs leading-5 text-[var(--text-soft)]">{row.description}</span>
            </span>
          </div>
        );
      },
    },
    {
      key: "group",
      label: "Aturan",
      width: 130,
      render: (row) => <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${row.group === "Pembayaran" ? "bg-sky-500/10 text-sky-700 dark:text-sky-300" : "bg-violet-500/10 text-violet-700 dark:text-violet-300"}`}>{row.group}</span>,
    },
    {
      key: "duration",
      label: "Durasi",
      width: 150,
      render: (row) => row.duration == null
        ? <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">Belum diatur</span>
        : <span className="text-sm font-bold tabular-nums text-[var(--fg)]">{row.duration.toLocaleString("id-ID")} {row.unit}</span>,
    },
    {
      key: "manage",
      label: "",
      width: 124,
      align: "right",
      cellClassName: "pr-5",
      render: () => <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]">Atur <ArrowRight size={14} /></span>,
    },
  ];

  const openPolicy = (policy: PolicyRow) => {
    lifecycle.clearFeedback();
    setActiveKey(policy.key);
  };

  const closeDrawer = () => {
    if (lifecycle.saving) return;
    setConfirmSave(false);
    setActiveKey(null);
    setDurationInput("");
  };

  const handleSave = async () => {
    if (!activeKey || !valid) return;
    const saved = await lifecycle.save(activeKey, duration);
    if (saved) {
      setConfirmSave(false);
      setActiveKey(null);
      setDurationInput("");
    }
  };

  return (
    <div className="space-y-6 px-4 pb-8 sm:px-6">
      <PageHeader
        title="Masa Berlaku & Retensi Data"
        subtitle="Atur toleransi pembayaran dan masa retensi Company, unit usaha, tenant, serta Add-on."
        icon={CalendarClock}
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/admin/konfigurasi")}>Kembali</ActionButton>}
      />

      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <Clock3 size={17} className="text-[var(--brand-primary)]" />
          <div>
            <h2 className="text-sm font-bold text-[var(--fg)]">Daftar aturan masa berlaku</h2>
        <p className="text-xs text-[var(--text-soft)]">Toleransi dihitung dari tanggal jatuh tempo dan dijalankan otomatis setiap hari. Company boleh aktif tanpa unit; unit hanya aktif saat Company aktif. Add-on memiliki siklus nonaktif dan retensi sendiri.</p>
          </div>
        </div>

        <p className="rounded-xl border border-sky-500/20 bg-sky-500/5 px-3.5 py-3 text-xs leading-5 text-sky-800 dark:text-sky-200">
          Penonaktifan otomatis memakai tanggal jatuh tempo yang tersimpan pada langganan. Tanggal untuk langganan baru dimulai saat onboarding disetujui; data langganan lama yang belum memiliki tanggal jatuh tempo tidak akan dinonaktifkan berdasarkan perkiraan.
        </p>

        {lifecycle.error && !activeKey && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 px-3.5 py-3 text-xs text-rose-700 dark:text-rose-300">
            <span>{lifecycle.error}</span>
            <ActionButton variant="outline" size="sm" onClick={() => void lifecycle.reload()}>Coba lagi</ActionButton>
          </div>
        )}
        {lifecycle.notice && <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-3 text-xs text-emerald-700 dark:text-emerald-300">{lifecycle.notice}</p>}

        <DataTable
          columns={columns}
          data={rows}
          getRowKey={(row) => row.key}
          onRowClick={openPolicy}
          loading={lifecycle.loading}
          emptyText="Aturan masa berlaku belum tersedia."
        minWidth={820}
          headerVariant="theme"
          rowClassName="group"
        />
      </section>

      <Drawer
        open={Boolean(activePolicy)}
        onClose={closeDrawer}
        title={activePolicy?.title ?? "Ubah aturan"}
        description={activePolicy?.description}
        size="md"
        closeOnOverlayClick={!lifecycle.saving}
        closeOnEscape={!lifecycle.saving}
        footer={(
          <div className="grid grid-cols-2 gap-3">
            <ActionButton variant="outline" icon={RotateCcw} disabled={lifecycle.saving} onClick={closeDrawer} className="w-full">Batal</ActionButton>
            <ActionButton icon={Save} disabled={lifecycle.saving || !valid || !dirty} loading={lifecycle.saving} onClick={() => setConfirmSave(true)} className="w-full">Simpan</ActionButton>
          </div>
        )}
      >
        {activePolicy && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">{ActivePolicyIcon && <ActivePolicyIcon size={17} />}</span>
                <div>
                  <p className="text-xs font-bold text-[var(--fg)]">Awal perhitungan</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{activePolicy.startLabel}</p>
                </div>
              </div>
              <p className="mt-3 border-t border-[var(--border-soft)] pt-3 text-xs leading-5 text-[var(--text-soft)]">{activePolicy.consequence}</p>
            </div>

            <TextInput
              label="Masa berlaku"
              value={durationInput}
              onChange={(value) => setDurationInput(value.replace(/\D/g, "").slice(0, 4))}
              type="text"
              inputMode="numeric"
              placeholder={`Masukkan jumlah ${activePolicy.unit}`}
              suffix={activePolicy.unit}
              icon={<CalendarClock size={16} />}
              helperText={`Masukkan bilangan bulat antara ${(activePolicy.minDuration ?? 1).toLocaleString("id-ID")} sampai ${activePolicy.maxDuration.toLocaleString("id-ID")} ${activePolicy.unit}.${activePolicy.minDuration === 0 ? " Nilai 0 berarti tanpa tambahan masa toleransi." : ""}`}
              error={durationInput && !valid ? `Nilai harus antara ${(activePolicy.minDuration ?? 1).toLocaleString("id-ID")} sampai ${activePolicy.maxDuration.toLocaleString("id-ID")} ${activePolicy.unit}.` : undefined}
              disabled={lifecycle.saving}
              fullWidth
            />
            {lifecycle.error && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-3.5 py-3 text-xs text-rose-700 dark:text-rose-300">{lifecycle.error}</p>}
          </div>
        )}
      </Drawer>

      <BaseModal
        open={confirmSave}
        onClose={() => !lifecycle.saving && setConfirmSave(false)}
        title="Simpan aturan ini?"
        subtitle={activeKey === "payment_expiry_days" || activeKey === "tenant_payment_expiry_days"
          ? "Perubahan digunakan untuk pengajuan onboarding baru yang memasuki tahap pembayaran."
          : activePolicy?.group === "Pembayaran"
            ? "Perubahan digunakan oleh pemeriksaan pembayaran otomatis harian untuk tanggal jatuh tempo mendatang dan yang belum diproses."
          : "Perubahan akan digunakan oleh pemeriksaan retensi otomatis yang berjalan harian."}
        icon={<CalendarClock size={19} />}
        footer={<div className="flex justify-end gap-2"><ActionButton variant="outline" disabled={lifecycle.saving} onClick={() => setConfirmSave(false)}>Batal</ActionButton><ActionButton icon={Check} loading={lifecycle.saving} disabled={!valid} onClick={() => void handleSave()}>Ya, Simpan</ActionButton></div>}
      >
        <div className="space-y-3">
          <p className="text-sm leading-6 text-[var(--text-soft)]">Masa berlaku <strong className="text-[var(--fg)]">{activePolicy?.title}</strong> akan menjadi <strong className="text-[var(--fg)]">{durationInput || "—"} {activePolicy?.unit}</strong>.</p>
          {activeKey?.endsWith("_payment_grace_days") && <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3.5 py-3 text-xs leading-5 text-amber-800 dark:text-amber-200">Entitas dengan tagihan jatuh tempo akan dinonaktifkan otomatis pada pemeriksaan harian setelah masa toleransi berakhir.</p>}
          {activePolicy?.group === "Retensi data" && <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3.5 py-3 text-xs leading-5 text-amber-800 dark:text-amber-200">Data yang sudah melewati batas baru dapat dihapus pada pemeriksaan otomatis harian berikutnya.</p>}
        </div>
      </BaseModal>
    </div>
  );
}
