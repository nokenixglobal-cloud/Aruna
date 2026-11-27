//=====================================================================
//apps\web\shared\base-features\rfq-center\rfq-create\RFQCreatePage.tsx
//=====================================================================

"use client";

import { useRouter } from "next/navigation";
import { Check, FileText, Globe2, LockKeyhole, Save, Sparkles, X } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import StatusPill from "@/components/ui/common/StatusPill";
import RadioGroup from "@/components/ui/forms/RadioGroup";

import RFQBasicInfoCard from "@/shared/base-features/rfq-center/rfq-create/components/RFQBasicInfoCard";
import RFQLocationCard from "@/shared/base-features/rfq-center/rfq-create/components/RFQLocationCard";
import RFQItemBarangForm from "@/shared/base-features/rfq-center/rfq-create/components/RFQItemBarangForm";
import RFQItemJasaForm from "@/shared/base-features/rfq-center/rfq-create/components/RFQItemJasaForm";
import RFQAttachmentCard from "@/shared/base-features/rfq-center/rfq-create/components/RFQAttachmentCard";
import RFQScheduleCard from "@/shared/base-features/rfq-center/rfq-create/components/RFQScheduleCard";
import RFQSupplierInviteCard from "@/shared/base-features/rfq-center/rfq-create/components/RFQSupplierInviteCard";
import { useRFQCreate } from "@/shared/base-features/rfq-center/rfq-create/hooks/useRFQCreate";
import type { RFQCreatePageProps } from "@/shared/base-features/rfq-center/rfq-create/types/rfq.types";

export default function RFQCreatePage(props: RFQCreatePageProps) {
  const router = useRouter();
  const mode = props.mode;
  const contextId = props.mode === "TENANT" ? props.tenantId : props.companyId;
  const scopeLabel = mode === "TENANT" ? "Tenant" : "Company";
  const isEditing = Boolean(props.draftId);
  const createState = useRFQCreate(mode, contextId, props.draftId);
  const {
    rfqType, setRfqType,
    requestingScope, setRequestingScope,
    requestingUnitUuid, setRequestingUnitUuid,
    catalogProducts, catalogProductsLoading, catalogProductsError, useProductCatalog,
    internalReference, setInternalReference,
    procurementMethod, setProcurementMethod,
    procurementType, setProcurementType,
    title, setTitle,
    durationDays, setDurationDays,
    estimatedBudget, setEstimatedBudget,
    scope, setScope,
    barangItems, setBarangItems,
    technicalSpecification, setTechnicalSpecification,
    jasaItems, setJasaItems,
    location, setLocation,
    offerTerms, setOfferTerms,
    attachments, setAttachments,
    existingAttachments, removeExistingAttachment, draftLoading, draftLoadError,
    invitedRecipients, setInvitedRecipients,
    references, referencesLoading, referencesError,
    validationErrors, draftSubmission, savingDraft, saveError, saveDraft,
  } = createState;
  const draftPayload = draftSubmission?.payload ?? null;
  const handleSaveDraft = async () => {
    try {
      await saveDraft();
      router.push(mode === "TENANT"
        ? `/dashboard/${encodeURIComponent(contextId)}/rfq-center/rfq-center`
        : "/dashboard/rfq-center/rfq");
    } catch {
      // Error is shown beside the save action through saveError.
    }
  };

  if (draftLoading) return <main className="grid min-h-[45vh] place-items-center text-sm text-[var(--text-soft)]">Memuat draft RFQ...</main>;
  if (draftLoadError) return <main className="mx-auto w-full max-w-3xl rounded-2xl border border-red-500/20 bg-red-500/5 p-5 text-sm text-red-700" role="alert">{draftLoadError}</main>;


  return (
    <main className="space-y-6 pb-16 text-[var(--fg)] sm:space-y-7">
      <PageHeader
        title={isEditing ? "Edit Draft RFQ" : "Buat RFQ Baru"}
        subtitle={isEditing ? "Perbarui data draft, lalu tinjau kembali sebelum dipublikasikan." : `Lengkapi kebutuhan pengadaan ${scopeLabel.toLowerCase()} sebelum RFQ dipublikasikan ke marketplace.`}
        badge={`${scopeLabel} · Pengadaan`}
        icon={<FileText size={28} strokeWidth={2} />}
        gradient
        className="!mb-0"
        actions={<StatusPill color="blue" label={isEditing ? "Draft · dapat diedit" : "Draft baru"} size="sm" />}
      />

      <section className="space-y-4" aria-labelledby="rfq-type-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--brand-primary)]">Langkah 01 · Pengaturan</p>
            <h2 id="rfq-type-heading" className="mt-1 text-lg font-extrabold tracking-tight">Tentukan cara supplier mengikuti RFQ</h2>
            <p className="mt-1 text-sm text-[var(--text-soft)]">Pilih visibilitas permintaan sebelum mengisi detail kebutuhan.</p>
          </div>
          {rfqType && <StatusPill color="emerald" label="Tipe RFQ dipilih" icon={<Check size={13} />} />}
        </div>

        <RadioGroup
          name="rfq-visibility"
          value={rfqType ?? ""}
          onChange={(value) => setRfqType(value as "terbuka" | "tertutup")}
          columns={2}
          size="md"
          options={[
            {
              value: "terbuka",
              label: "RFQ Terbuka",
              description: "Supplier marketplace yang memenuhi kebutuhan dapat mengirimkan penawaran.",
              helper: "Jangkauan supplier lebih luas",
              icon: <Globe2 size={18} />,
            },
            {
              value: "tertutup",
              label: "RFQ Tertutup",
              description: "Undang supplier pilihan secara khusus untuk mengikuti proses pengadaan.",
              helper: "Penawaran hanya dari supplier undangan",
              icon: <LockKeyhole size={18} />,
            },
          ]}
        />
      </section>

      {!rfqType ? (
        <GlassCard className="!rounded-3xl !p-5 sm:!p-7">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-violet-500/10 text-violet-600"><Sparkles size={22} /></span>
            <div><h3 className="font-bold">Mulai dari tipe RFQ</h3><p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">Setelah memilih tipe, bagian detail kebutuhan, lokasi, jadwal, dan skema harga akan tersedia untuk dilengkapi.</p></div>
          </div>
        </GlassCard>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-[var(--border-soft)] py-3 text-xs font-semibold text-[var(--text-soft)]">
            <span className="inline-flex items-center gap-2 text-[var(--brand-primary)]"><span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--brand-primary)] text-[10px] text-[var(--primary-foreground)]">1</span>Informasi & item</span>
            <span className="hidden h-px w-8 bg-[var(--border-soft)] sm:block" />
            <span className="inline-flex items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--surface-soft)] text-[10px]">2</span>Lokasi & jadwal</span>
            <span className="hidden h-px w-8 bg-[var(--border-soft)] sm:block" />
            <span className="inline-flex items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--surface-soft)] text-[10px]">3</span>Ketentuan penawaran</span>
          </div>

          <div className="grid grid-cols-1 items-start gap-5 xl:gap-6">
            <div className="min-w-0 space-y-5">
              {rfqType === "tertutup" && (
                <RFQSupplierInviteCard
                  mode={mode}
                  invitedRecipients={invitedRecipients}
                  setInvitedRecipients={setInvitedRecipients}
                />
              )}

              <RFQBasicInfoCard
                mode={mode}
                requestingScope={requestingScope}
                onRequestingScopeChange={setRequestingScope}
                requestingUnitUuid={requestingUnitUuid}
                onRequestingUnitUuidChange={setRequestingUnitUuid}
                companyUnitOptions={references.companyUnits}
                companyUnitsLoading={referencesLoading}
                procurementType={procurementType}
                setProcurementType={setProcurementType}
                procurementMethod={procurementMethod}
                onProcurementMethodChange={setProcurementMethod}
                internalReference={internalReference}
                onInternalReferenceChange={setInternalReference}
                title={title}
                onTitleChange={setTitle}
                durationDays={durationDays}
                onDurationDaysChange={setDurationDays}
                estimatedBudget={estimatedBudget}
                onEstimatedBudgetChange={setEstimatedBudget}
                scope={scope}
                onScopeChange={setScope}
                technicalSpecification={technicalSpecification}
                onTechnicalSpecificationChange={setTechnicalSpecification}
              />

              {(procurementType === "barang" || procurementType === "both") && (
                <RFQItemBarangForm
                  items={barangItems}
                  setItems={setBarangItems}
                  catalogEnabled={useProductCatalog}
                  catalogProducts={catalogProducts}
                  catalogLoading={catalogProductsLoading}
                  catalogError={catalogProductsError}
                  brandOptions={references.brands}
                  optionsError={referencesError}
                />
              )}
              {(procurementType === "jasa" || procurementType === "both") && (
                <RFQItemJasaForm
                  items={jasaItems}
                  setItems={setJasaItems}
                  optionsError={referencesError}
                />
              )}
              <RFQAttachmentCard
                value={attachments}
                onChange={(patch) => setAttachments((current) => ({ ...current, ...patch }))}
                existingAttachments={existingAttachments}
                onRemoveExisting={removeExistingAttachment}
              />
              <RFQScheduleCard
                value={offerTerms}
                onChange={(patch) => setOfferTerms((current) => ({ ...current, ...patch }))}
              />
              <RFQLocationCard
                value={location}
                onChange={(patch) => setLocation((current) => ({ ...current, ...patch }))}
              />
              {saveError && <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600">RFQ belum tersimpan: {saveError}</p>}
              <StickyActionCard
                icon={<FileText size={18} />}
                title={isEditing ? "Simpan perubahan draft" : "Simpan RFQ sebagai draft"}
                description={draftPayload ? (isEditing ? "Perubahan siap disimpan. RFQ tetap berstatus draft sampai dipublikasikan." : "Semua data RFQ sudah lengkap. Simpan sebagai draft untuk ditinjau sebelum publikasi.") : (validationErrors[0] ?? "Lengkapi data RFQ sebelum menyimpan draft.")}
                actions={(
                  <>
                    <ActionButton type="button" variant="outline" icon={<X size={16} />} onClick={() => router.back()} className="!rounded-xl">
                      Batal
                    </ActionButton>
                    <ActionButton
                      variant="primary"
                      disabled={!draftPayload || savingDraft}
                      onClick={handleSaveDraft}
                      icon={savingDraft ? <Sparkles size={16} className="animate-pulse" /> : <Save size={16} />}
                      className="!rounded-xl"
                      title={draftPayload ? "Simpan RFQ sebagai draft." : (validationErrors[0] ?? "Lengkapi data RFQ.")}
                    >
                      {savingDraft ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Simpan RFQ"}
                    </ActionButton>
                  </>
                )}
                actionsClassName="flex-col-reverse sm:flex-row"
                className="mt-8"
              />
            </div>
          </div>
        </>
      )}
    </main>
  );
}














