"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock3, Globe, KeyRound, Laptop, LockKeyhole, Network, Shield, Smartphone } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import type { AccessRulesMode, AccessRulesPolicy } from "../types/access-rules.types";
import { useAccessRules } from "../hooks/useAccessRules";

function updateRule<K extends keyof AccessRulesPolicy>(
  current: AccessRulesPolicy,
  key: K,
  value: AccessRulesPolicy[K],
): AccessRulesPolicy {
  return { ...current, [key]: value };
}

export default function AccessRulesPage({ mode, contextId, backHref }: { mode: AccessRulesMode; contextId?: string; backHref?: string }) {
  const router = useRouter();
  const { data, rules, setRules, loading, saving, error, notice, save } = useAccessRules(mode, contextId);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const title = mode === "SYSTEM" ? "Aturan Akses System" : mode === "COMPANY" ? "Aturan Akses Company" : "Aturan Akses Tenant";
  const roleOptions = data?.role_options ?? [];
  const set = <K extends keyof AccessRulesPolicy>(key: K, value: AccessRulesPolicy[K]) => setRules((current) => updateRule(current, key, value));
  const submit = async () => {
    const success = await save();
    if (success) setConfirmOpen(false);
  };

  return (
    <div className="space-y-6 pb-28 text-[var(--fg)]">
      <PageHeader
        title={title}
        subtitle="Atur role, jam akses, perangkat, dan alamat IP yang boleh menggunakan aplikasi. Aturan langsung diperiksa pada setiap permintaan API."
        icon={Shield}
        actions={<ActionButton variant="outline" size="sm" icon={ArrowLeft} onClick={() => backHref ? router.push(backHref) : router.back()}>Kembali</ActionButton>}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryCard icon={<Shield size={19} />} title="Status aturan" value={loading ? "…" : rules.is_enabled ? "Aktif" : "Nonaktif"} description={rules.is_enabled ? "Pembatasan sedang diterapkan" : "Akses berjalan tanpa pembatasan tambahan"} tone={rules.is_enabled ? "success" : "info"} variant="glass" />
        <SummaryCard icon={<KeyRound size={19} />} title="Role terdampak" value={loading ? "…" : rules.restricted_roles.length ? rules.restricted_roles.length.toLocaleString("id-ID") : "Semua"} description={rules.restricted_roles.length ? "Role terpilih menerima aturan" : "Aturan berlaku untuk semua role"} tone="info" variant="glass" />
        <SummaryCard icon={<Network size={19} />} title="IP diizinkan" value={loading ? "…" : rules.allowed_ips.length ? rules.allowed_ips.length.toLocaleString("id-ID") : "Semua"} description={rules.allowed_ips.length ? "Hanya alamat IP terdaftar" : "Tidak dibatasi berdasarkan IP"} tone="warning" variant="glass" />
      </div>

      {error && <div role="alert" className="rounded-2xl border border-[var(--danger)]/20 bg-[var(--danger)]/10 px-4 py-3 text-sm text-[var(--danger)]">{error}</div>}
      {notice && <div role="status" className="rounded-2xl border border-[var(--success)]/20 bg-[var(--success)]/10 px-4 py-3 text-sm text-[var(--success)]">{notice}</div>}

      <GlassCard mode="glass" className="space-y-5 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><LockKeyhole size={17} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold">Pembatasan akses</h2>
            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Pengelola tetap dapat membuka halaman ini untuk meninjau atau menonaktifkan aturan. Super Admin juga tetap dapat memulihkan aturan System.</p>
          </div>
          <StatusPill color={rules.is_enabled ? "emerald" : "gray"}>{rules.is_enabled ? "Aktif" : "Nonaktif"}</StatusPill>
        </div>
        <CheckboxFilterItem
          label="Aktifkan aturan akses"
          description="Terapkan pembatasan yang dikonfigurasi di bawah ini pada permintaan API."
          icon={<Shield size={16} />}
          checked={rules.is_enabled}
          disabled={loading}
          variant="soft"
          fullWidth
          onChange={(checked) => set("is_enabled", checked)}
        />
      </GlassCard>

      <div className="grid gap-5 xl:grid-cols-2">
        <GlassCard mode="glass" className="space-y-5 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><KeyRound size={17} /></span>
            <div><h2 className="text-sm font-bold">Role dan waktu</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Pilih akun yang dikenai aturan dan rentang jam akses.</p></div>
          </div>
          <SearchableSelect
            multiple
            label="Role yang dikenai aturan"
            placeholder="Pilih role atau biarkan kosong untuk semua"
            value={rules.restricted_roles}
            options={roleOptions}
            disabled={loading || !roleOptions.length}
            onChange={(value) => set("restricted_roles", value)}
            helperText={mode === "SYSTEM" ? "Role kosong berarti semua role System yang dapat dipilih; Super Admin selalu dikecualikan." : "Role kosong berarti aturan berlaku untuk semua role pada cakupan ini."}
          />
          {!loading && roleOptions.length === 0 && <p className="text-xs text-[var(--text-soft)]">Belum ada role aktif yang dapat dipilih.</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput type="time" label="Mulai akses" value={rules.start_time} disabled={loading} iconLeft={<Clock3 size={16} />} onChange={(value) => set("start_time", String(value))} />
            <TextInput type="time" label="Akhir akses" value={rules.end_time} disabled={loading} iconLeft={<Clock3 size={16} />} onChange={(value) => set("end_time", String(value))} />
          </div>
          <p className="text-[11px] leading-5 text-[var(--text-soft)]">Kosongkan kedua waktu agar akses tidak dibatasi jam. Jika waktu akhir lebih awal dari waktu mulai, rentang dianggap melewati tengah malam.</p>
        </GlassCard>

        <GlassCard mode="glass" className="space-y-5 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Laptop size={17} /></span>
            <div><h2 className="text-sm font-bold">Perangkat dan jaringan</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Tentukan perangkat dan alamat IP yang diizinkan.</p></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <CheckboxFilterItem label="Izinkan perangkat mobile" icon={<Smartphone size={16} />} checked={rules.allow_mobile} disabled={loading} variant="soft" onChange={(checked) => set("allow_mobile", checked)} />
            <CheckboxFilterItem label="Izinkan desktop / web" icon={<Laptop size={16} />} checked={rules.allow_desktop} disabled={loading} variant="soft" onChange={(checked) => set("allow_desktop", checked)} />
          </div>
          <TextAreaInput
            label="IP yang diizinkan"
            value={rules.allowed_ips.join("\n")}
            placeholder="Contoh:\n192.168.1.10\n203.0.113.8"
            rows={3}
            disabled={loading}
            iconLeft={<Globe size={16} />}
            helperText="Satu IP persis per baris. Kosongkan untuk mengizinkan semua IP."
            onChange={(value) => set("allowed_ips", value.split(/[\n,;]+/).map((item) => item.trim()).filter(Boolean))}
          />
        </GlassCard>
      </div>

      <StickyActionCard
        showInfo={false}
        actionsClassName="w-full"
        actions={<div className="flex w-full justify-end"><ActionButton variant="primary" icon={Shield} disabled={loading || saving} loading={saving} onClick={() => setConfirmOpen(true)}>Simpan Aturan</ActionButton></div>}
      />

      <BaseModal
        open={confirmOpen}
        onClose={() => !saving && setConfirmOpen(false)}
        title="Terapkan aturan akses?"
        subtitle="Perubahan berlaku langsung untuk permintaan API pada cakupan ini."
        icon={<Shield size={20} />}
        footer={<div className="flex gap-3"><ActionButton className="flex-1" variant="outline" disabled={saving} onClick={() => setConfirmOpen(false)}>Batal</ActionButton><ActionButton className="flex-1" variant="primary" loading={saving} onClick={() => void submit()}>Ya, Simpan</ActionButton></div>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{rules.is_enabled ? "Pastikan role, jam, perangkat, dan IP telah sesuai. Pengelola masih dapat membuka halaman ini untuk mengubah atau menonaktifkan aturan." : "Aturan akan disimpan dalam keadaan nonaktif dan tidak membatasi permintaan API."}</p>
      </BaseModal>
    </div>
  );
}
