//=========================================================================================
// apps\web\shared\base-features\rfq-center\rfq-create\components\RFQSupplierInviteCard.tsx
//=========================================================================================

"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { BadgeCheck, Building2, MapPin, Search, ShieldAlert, Store, UserRound, X } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import QuickAction from "@/components/ui/buttons/QuickAction";
import { validateRFQInvitee } from "../services/rfq.service";
import type { RFQInvitee, RFQMode } from "../types/rfq.types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type ValidationStatus = "idle" | "checking" | "valid" | "self" | "not_found" | "ambiguous" | "error";

function inviteeAccountKey(recipient: RFQInvitee) {
  return recipient.entity_type === "TENANT"
    ? `TENANT:${recipient.account_id ?? recipient.entity_id}`
    : `COMPANY:${recipient.account_id ?? recipient.entity_id}`;
}

export default function RFQSupplierInviteCard({
  mode,
  invitedRecipients,
  setInvitedRecipients,
}: {
  mode: RFQMode;
  invitedRecipients: RFQInvitee[];
  setInvitedRecipients: Dispatch<SetStateAction<RFQInvitee[]>>;
}) {
  const [provinceId, setProvinceId] = useState("");
  const [cityId, setCityId] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<ValidationStatus>("idle");
  const [validatedRecipient, setValidatedRecipient] = useState<RFQInvitee | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const resetValidation = () => {
    setStatus("idle");
    setValidatedRecipient(null);
    setErrorMessage("");
  };

  useEffect(() => {
    if (!provinceId || !cityId || name.trim().length < 2) {
      setStatus("idle");
      setValidatedRecipient(null);
      setErrorMessage("");
      return;
    }

    let active = true;
    const timer = window.setTimeout(async () => {
      setStatus("checking");
      setValidatedRecipient(null);
      setErrorMessage("");
      try {
        const result = await validateRFQInvitee(mode, {
          province_id: provinceId,
          city_id: cityId,
          name: name.trim(),
        });
        if (!active) return;
        if (result.status === "valid" && result.recipient) {
          setValidatedRecipient(result.recipient);
          setStatus("valid");
          setErrorMessage(invitedRecipients.some((item) => inviteeAccountKey(item) === inviteeAccountKey(result.recipient!))
            ? "Akun Company/Tenant ini sudah ada dalam daftar undangan." : "");
        } else {
          setStatus(result.status);
        }
      } catch (error) {
        if (!active) return;
        setStatus("error");
        setErrorMessage(error instanceof Error ? error.message : "Validasi penerima gagal. Coba lagi.");
      }
    }, 450);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [provinceId, cityId, name, mode, invitedRecipients]);

  const addRecipient = () => {
    if (!validatedRecipient || invitedRecipients.some((item) => inviteeAccountKey(item) === inviteeAccountKey(validatedRecipient))) return;
    setInvitedRecipients((current) => [...current, validatedRecipient]);
    setName("");
    resetValidation();
  };

  const removeRecipient = (recipient: RFQInvitee) => {
    setInvitedRecipients((current) => current.filter((item) =>
      item.entity_type !== recipient.entity_type || item.entity_id !== recipient.entity_id,
    ));
  };

  const statusView = () => {
    if (status === "idle") return <p className="text-sm text-[var(--text-soft)]">Status kecocokan akan tampil setelah nama diperiksa.</p>;
    if (status === "checking") return <p className="inline-flex items-center gap-2 text-sm text-[var(--text-soft)]"><span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--brand-primary)]/25 border-t-[var(--brand-primary)]" />Memeriksa data Company, unit usaha, atau Tenant…</p>;
    if (status === "valid" && validatedRecipient) {
      return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-2.5 text-emerald-700 dark:text-emerald-300">
            <BadgeCheck size={19} className="mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="font-bold">Data valid · {validatedRecipient.name}</p>
              <p className="mt-0.5 text-xs text-[var(--text-soft)]">
                {validatedRecipient.entity_type === "COMPANY_UNIT"
                  ? `Unit usaha · ${validatedRecipient.company_name || "Company"}`
                  : validatedRecipient.entity_type === "COMPANY" ? "Company" : "Tenant"}
                {` · ${validatedRecipient.kabupaten_name}, ${validatedRecipient.province_name}`}
              </p>
              {errorMessage && <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-300">{errorMessage}</p>}
            </div>
          </div>
          {!errorMessage && <QuickAction label="Tambahkan" icon={BadgeCheck} variant="secondary" size="sm" onClick={addRecipient} />}
        </div>
      );
    }
    const message = status === "not_found"
      ? "Akun Company, unit usaha, atau Tenant tidak ditemukan. Periksa kembali nama dan wilayahnya."
      : status === "self"
        ? "Akun yang membuat RFQ tidak dapat mengundang dirinya sendiri."
      : status === "ambiguous"
        ? "Nama dan wilayah cocok dengan lebih dari satu akun. Periksa kembali nama yang diinput."
        : errorMessage || "Data belum dapat divalidasi.";
    return <p className="inline-flex items-start gap-2 text-sm text-amber-700 dark:text-amber-300"><ShieldAlert size={17} className="mt-0.5 shrink-0" />{message}</p>;
  };

  return (
    <GlassCard className="!rounded-3xl !p-4 sm:!p-5">
      <FormSection
        title="Undang Company / Unit Usaha / Tenant"
        subtitle="Masukkan nama Company, unit usaha, atau Tenant sesuai profil publik. Undangan diteruskan ke akun induknya."
        subtitleClassName="!max-w-none w-full"
        icon={UserRound}
        iconVariant="primary"
        divider={false}
        variant="bold"
        className="!space-y-2"
      >
        <div className="space-y-5">
          <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 sm:p-5">
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.45fr)] lg:items-end">
              <SearchableSelect
                label="Provinsi"
                placeholder="Pilih provinsi"
                searchPlaceholder="Cari provinsi..."
                emptyMessage="Provinsi tidak ditemukan."
                icon={<MapPin size={16} />}
                fetchUrl={`${API}/wilayah/provinsi`}
                valueKey="id"
                labelKey="name"
                value={provinceId}
                onChange={(value) => {
                  setProvinceId(value || "");
                  setCityId("");
                  resetValidation();
                }}
              />
              <SearchableSelect
                label="Kabupaten/Kota"
                placeholder={provinceId ? "Pilih kabupaten/kota" : "Pilih provinsi dahulu"}
                searchPlaceholder="Cari kabupaten/kota..."
                emptyMessage="Kabupaten/kota tidak ditemukan."
                icon={<MapPin size={16} />}
                disabled={!provinceId}
                fetchUrl={provinceId ? `${API}/wilayah/kabupaten?provinsi_id=${provinceId}` : undefined}
                valueKey="id"
                labelKey="name"
                value={cityId}
                onChange={(value) => {
                  setCityId(value || "");
                  resetValidation();
                }}
              />
              <label className="block space-y-1.5 text-sm font-medium text-[var(--fg)]">
                <span>Nama Company / Unit Usaha / Tenant</span>
                <span className="relative block">
                  <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-soft)]" />
                  <input
                    value={name}
                    onChange={(event) => { setName(event.target.value); resetValidation(); }}
                    placeholder="Ketik nama Company, unit usaha, atau Tenant sesuai profil publik"
                    autoComplete="off"
                    className="h-11 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--card)] pl-10 pr-3 text-sm text-[var(--fg)] outline-none transition placeholder:text-[var(--text-soft)]/70 focus:border-[var(--brand-primary)]/60 focus:ring-2 focus:ring-[var(--brand-primary)]/10"
                  />
                </span>
              </label>
            </div>
          </section>

          <div role="status" aria-live="polite" className={`rounded-2xl border p-3.5 ${status === "valid" ? "border-emerald-500/25 bg-emerald-500/5" : status === "self" || status === "not_found" || status === "ambiguous" || status === "error" ? "border-amber-500/25 bg-amber-500/5" : "border-[var(--border-soft)] bg-[var(--surface-soft)]/50"}`}>
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">Status kecocokan</p>
            {statusView()}
          </div>

          <section aria-label="Daftar penerima undangan" className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-3.5 sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[var(--fg)]">Penerima undangan</h3>
                <p className="mt-0.5 text-xs text-[var(--text-soft)]">{invitedRecipients.length} akun akan menerima notifikasi di dashboard</p>
              </div>
              <span className="grid h-8 min-w-8 place-items-center rounded-full border border-[var(--brand-primary)]/15 bg-[var(--brand-primary-soft)] px-2 text-xs font-bold text-[var(--brand-primary)]">{invitedRecipients.length}</span>
            </div>
            {invitedRecipients.length ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {invitedRecipients.map((recipient) => (
                  <li key={`${recipient.entity_type}:${recipient.entity_id}`} className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2.5 shadow-sm">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">{recipient.entity_type === "TENANT" ? <Store size={15} /> : <Building2 size={15} />}</span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--fg)]">{recipient.name}</p>
                        <p className="truncate text-xs text-[var(--text-soft)]">
                          {recipient.entity_type === "COMPANY_UNIT"
                            ? `Unit usaha · ${recipient.company_name || "Company"}`
                            : recipient.entity_type === "COMPANY" ? "Company" : "Tenant"}
                          {` · ${recipient.kabupaten_name}, ${recipient.province_name}`}
                        </p>
                      </div>
                    </div>
                    <button type="button" aria-label={`Hapus undangan untuk ${recipient.name}`} title="Hapus undangan" onClick={() => removeRecipient(recipient)} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[var(--text-soft)] transition hover:bg-red-500/10 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"><X size={16} /></button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-dashed border-[var(--border-soft)] px-3 py-3 text-xs text-[var(--text-soft)]">Belum ada Company, unit usaha, atau Tenant yang ditambahkan.</p>
            )}
          </section>
        </div>
      </FormSection>
    </GlassCard>
  );
}
