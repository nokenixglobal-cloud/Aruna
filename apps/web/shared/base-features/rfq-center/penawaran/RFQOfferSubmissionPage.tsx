//=============================================================================
//apps\web\shared\base-features\rfq-center\penawaran\RFQOfferSubmissionPage.tsx
//=============================================================================

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowLeftRight, CheckCircle2, ClipboardList, LoaderCircle, Save, Send } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import PageHeader from "@/components/ui/common/PageHeader";
import { useRFQOfferSubmission } from "./hooks/useRFQOfferSubmission";
import RFQOfferFormCard from "./components/RFQOfferFormCard";
import RFQOfferItemsCard from "./components/RFQOfferItemsCard";
import RFQOfferReferenceCard from "./components/RFQOfferReferenceCard";
import RFQOfferNeedsCard from "./components/RFQOfferNeedsCard";
import RFQOfferProductsCard from "./components/RFQOfferProductsCard";
import RFQOfferSummaryCard from "./components/RFQOfferSummaryCard";
import type { RFQOfferSubmissionPageProps } from "./types/rfq-offer.types";
import { formatRFQOfferMoney } from "./utils/rfq-offer.utils";

export default function RFQOfferSubmissionPage({ mode, rfqId: rfqIdProp, contextId: contextIdProp, bidderName, bidderLogoUrl }: RFQOfferSubmissionPageProps) {
  const params = useParams<{ id?: string }>();
  const rfqId = rfqIdProp || String(params?.id ?? "").trim();
  const routeContextId = String((params as { contextUuid?: string })?.contextUuid ?? "").trim();
  const contextId = contextIdProp || routeContextId;
  const dashboardPath = mode === "COMPANY" ? "/dashboard/rfq-center" : `/dashboard/${encodeURIComponent(routeContextId)}/rfq-center`;
  const { rfq, offer, draft, companyUnits, paymentAccounts, paymentAccountsLoading, paymentAccountsError, products, productsLoading, productsError, grandTotal, canSubmit, isDraftDirty, loading, saving, savingDraft, error, success, uploadRevision, setField, setCompanyUnit, setItemPrice, setItemQuantity, setCatalogProduct, setCatalogProductUnit, addNextGoodsItem, removeGoodsItem, setDocuments, removeExistingAttachment, createOfferLetter, saveDraft, submit } = useRFQOfferSubmission(rfqId, mode, contextId, bidderName, bidderLogoUrl);
  const contextName = mode === "COMPANY" ? "Company" : "Tenant";
  const backPath = `/rfq-center/${rfqId}`;

  return (
    <main className="mx-auto w-full space-y-5 pb-28 text-[var(--fg)] sm:space-y-6">
      <PageHeader
        title="Ajukan Penawaran RFQ"
        subtitle="Tinjau kebutuhan pemilik RFQ, lalu kirim harga dan komitmen pemenuhan dari dashboard Anda."
        badge={`Dashboard ${contextName} · Pengadaan`}
        icon={<ClipboardList size={27} strokeWidth={2} />}
        gradient
        className="!mb-0"
      />

      {error && !rfq && !loading ? <GlassCard className="!rounded-3xl !p-8 text-center"><AlertCircle size={24} className="mx-auto text-amber-600" /><h2 className="mt-3 font-bold">RFQ belum dapat dimuat</h2><p className="mt-1 text-sm text-[var(--text-soft)]">{error}</p><Link href={backPath} className="mt-4 inline-flex text-sm font-bold text-[var(--brand-primary)]">Kembali ke RFQ</Link></GlassCard> : loading ? <GlassCard className="!rounded-3xl !p-8 text-center text-sm text-[var(--text-soft)]"><LoaderCircle size={18} className="mr-2 inline animate-spin" />Memuat spesifikasi RFQ dan penawaran Anda...</GlassCard> : rfq ? (
        <>
          <RFQOfferReferenceCard rfq={rfq} technicalSpecification={draft.technicalSpecification} onTechnicalSpecificationChange={(value) => setField("technicalSpecification", value)} />
          {offer?.id && rfq.procurement_method === "nego" && <GlassCard className="!rounded-2xl !p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-500/10 text-violet-600"><ArrowLeftRight size={17} /></span><div><p className="text-xs font-extrabold">Ruang negosiasi tersedia</p><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Lihat revisi dari pembuat RFQ dan lanjutkan diskusi khusus penawaran ini.</p></div></div><Link href={`${dashboardPath}/negosiasi?rfqId=${encodeURIComponent(rfqId)}&offerId=${encodeURIComponent(offer.id)}`} className="inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)] px-3.5 text-xs font-bold text-[var(--brand-primary)] transition hover:border-[var(--brand-primary)]/40"><ArrowLeftRight size={14} />Buka negosiasi</Link></div></GlassCard>}
          <RFQOfferNeedsCard rfq={rfq} />
          <RFQOfferProductsCard
            mode={mode}
            rfq={rfq}
            companyUnits={companyUnits}
            selectedCompanyUnitUuid={draft.bidderCompanyUnitUuid}
            onCompanyUnitChange={setCompanyUnit}
            products={products}
            productsLoading={productsLoading}
            productsError={productsError}
            catalogProductIds={draft.catalogProductIds}
            catalogProductUnitIds={draft.catalogProductUnitIds}
            itemPrices={draft.itemPrices}
            itemQuantities={draft.itemQuantities}
            activeGoodsItemIds={draft.activeGoodsItemIds}
            onProductChange={setCatalogProduct}
            onProductUnitChange={setCatalogProductUnit}
            onPriceChange={setItemPrice}
            onQuantityChange={setItemQuantity}
            onAddNextItem={addNextGoodsItem}
            onRemoveItem={removeGoodsItem}
          />
          <RFQOfferItemsCard rfq={rfq} itemPrices={draft.itemPrices} onItemPriceChange={setItemPrice} />
          <RFQOfferSummaryCard rfq={rfq} itemPrices={draft.itemPrices} itemQuantities={draft.itemQuantities} ppnRate={draft.ppnRate} taxTreatment={String(rfq.tax_treatment ?? "")} onPPNRateChange={(value) => setField("ppnRate", value)} />
          <RFQOfferFormCard draft={draft} submitted={Boolean(offer)} attachments={offer?.attachments ?? []} uploadRevision={uploadRevision} paymentAccounts={paymentAccounts} paymentAccountsLoading={paymentAccountsLoading} paymentAccountsError={paymentAccountsError} onChange={setField} onPaymentAccountChange={(id) => setField("paymentAccountId", id)} onDocumentsChange={setDocuments} onRemoveAttachment={removeExistingAttachment} onCreatePdf={createOfferLetter} />
          {error && <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-700"><AlertCircle size={16} className="mt-0.5 shrink-0" /><p>{error}</p></div>}
          {success && <div role="status" className="flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-700"><CheckCircle2 size={16} className="mt-0.5 shrink-0" /><p>{success}</p></div>}
          <StickyActionCard
            icon={<Send size={18} />}
            title={offer ? "Perbarui penawaran Anda" : "Siap mengirim penawaran?"}
            description={canSubmit ? `Grand Total penawaran saat ini ${formatRFQOfferMoney(grandTotal)}. Pastikan harga dan jangka waktu sudah sesuai dengan RFQ.` : "Lengkapi semua data wajib. Isi 0 pada PPN jika tidak dikenakan; foto dan dokumen bersifat opsional."}
            action={<div className="flex w-full flex-col-reverse items-stretch justify-end gap-2 sm:w-auto sm:flex-row sm:items-center"><Link href={backPath} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-4 text-xs font-semibold text-[var(--text-soft)] transition hover:border-[var(--brand-primary)]/35 hover:text-[var(--fg)]"><ArrowLeft size={15} /> Kembali</Link><ActionButton variant="outline" icon={<Save size={16} />} loading={savingDraft} disabled={saving || savingDraft || !isDraftDirty} onClick={() => void saveDraft()} className="w-full !rounded-xl sm:w-auto">Simpan Draft</ActionButton><ActionButton variant="primary" icon={<Send size={16} />} loading={saving} disabled={saving || savingDraft || !canSubmit} onClick={() => void submit()} className="w-full !rounded-xl sm:w-auto">{offer ? "Perbarui Penawaran" : "Kirim Penawaran"}</ActionButton></div>}
            className="mt-6"
          />
        </>
      ) : null}
    </main>
  );
}
