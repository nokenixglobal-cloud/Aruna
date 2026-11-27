"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, BadgeCheck, Building2, CalendarClock, CircleDollarSign, FileText, ReceiptText, Search, Store, WalletCards } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import ActionButton from "@/components/ui/buttons/ActionButton";
import AdminGuard from "../../../adminGuard";
import { getBillingInvoiceSnapshot } from "../services/subscription-billing.service";
import { useSubscriptionBilling } from "../hooks/useSubscriptionBilling";
import { formatBillingMoney } from "../utils/subscription-billing.format";
import type { BillingInvoice } from "../types/subscription-billing.types";
import { openOnboardingInvoice } from "../../pajak-ppn/utils/onboarding-invoice-pdf";
import InvoiceTable from "./InvoiceTable";
import SubscriptionTable from "./SubscriptionTable";

export default function SubscriptionBillingPage() {
  const router = useRouter();
  const data = useSubscriptionBilling();
  const [invoicePreviewError, setInvoicePreviewError] = useState("");

  const openInvoicePdf = async (row: BillingInvoice) => {
    setInvoicePreviewError("");
    const previewWindow = window.open("about:blank", "_blank");
    if (!previewWindow) { setInvoicePreviewError("Browser memblokir tab invoice. Izinkan pop-up untuk situs ini, lalu coba lagi."); return; }
    previewWindow.document.title = `Menyiapkan invoice ${row.invoice_no}`;
    previewWindow.document.body.textContent = "Menyiapkan PDF invoice…";
    previewWindow.document.body.style.cssText = "margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f6fb;color:#141f37;font:500 15px system-ui,sans-serif";
    try { await openOnboardingInvoice(await getBillingInvoiceSnapshot(row.id), previewWindow); }
    catch (cause) { previewWindow.close(); setInvoicePreviewError(cause instanceof Error ? cause.message : "Invoice tidak dapat dibuka."); }
  };

  return <AdminGuard><div className="space-y-6">
    <PageHeader title="Langganan & Tagihan" subtitle="Pantau invoice onboarding dan status paket company, unit usaha, tenant, serta add-on." icon={ReceiptText} actions={<ActionButton variant="outline" size="sm" icon={ArrowLeft} onClick={() => router.push("/admin/keuangan")}>Kembali</ActionButton>} />

    <SegmentedControl ariaLabel="Jenis data langganan dan tagihan" value={data.tab} onChange={data.setTab} options={[
      { value: "invoices", label: "Invoice & Tagihan", icon: <FileText size={16} /> },
      { value: "subscriptions", label: "Langganan Aktif", icon: <CalendarClock size={16} /> },
    ]} />

    {data.tab === "invoices" ? <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={FileText} title="Total Invoice" value={data.invoiceSummary.invoice_count.toLocaleString("id-ID")} description="Invoice onboarding tercatat" />
        <SummaryCard icon={BadgeCheck} title="Invoice Lunas" value={data.invoiceSummary.paid_count.toLocaleString("id-ID")} description="Pembayaran telah diterima" tone="success" />
        <SummaryCard icon={WalletCards} title="Belum Dibayar" value={data.invoiceSummary.unpaid_count.toLocaleString("id-ID")} description={`${data.invoiceSummary.overdue_count.toLocaleString("id-ID")} sudah melewati jatuh tempo`} tone={data.invoiceSummary.overdue_count ? "warning" : "neutral"} />
        <SummaryCard icon={CircleDollarSign} title="Nilai Outstanding" value={formatBillingMoney(data.invoiceSummary.outstanding_amount)} description={`Diterima bulan ini ${formatBillingMoney(data.invoiceSummary.paid_this_month)}`} tone="info" />
      </div>
      <GlassCard className="!rounded-3xl !p-4 sm:!p-5"><div className="grid gap-3 md:grid-cols-[minmax(240px,1fr)_210px_210px] md:items-end">
        <TextInput label="Cari invoice / pelanggan" value={data.invoiceFilters.search} onChange={(value) => data.setInvoiceFilters((prev) => ({ ...prev, search: value }))} placeholder="Nomor invoice, nama, email..." iconLeft={<Search size={16} />} />
        <SearchableSelect label="Status pembayaran" value={data.invoiceFilters.status} onChange={(value) => data.setInvoiceFilters((prev) => ({ ...prev, status: value }))} options={[{ value: "ALL", label: "Semua status" }, { value: "PAID", label: "Lunas" }, { value: "UNPAID", label: "Menunggu Pembayaran" }, { value: "OVERDUE", label: "Jatuh Tempo" }, { value: "FAILED", label: "Gagal" }, { value: "CANCELLED", label: "Dibatalkan" }]} placeholder="Pilih status" icon={<CalendarClock size={16} />} />
        <SearchableSelect label="Sumber tagihan" value={data.invoiceFilters.sourceType} onChange={(value) => data.setInvoiceFilters((prev) => ({ ...prev, sourceType: value }))} options={[{ value: "ALL", label: "Semua sumber" }, { value: "COMPANY_ONBOARDING", label: "Onboarding Company" }, { value: "TENANT_ONBOARDING", label: "Onboarding Tenant" }, { value: "COMPANY_RENEWAL", label: "Perpanjangan Company" }, { value: "UNIT_RENEWAL", label: "Perpanjangan Unit Usaha" }, { value: "TENANT_RENEWAL", label: "Perpanjangan Tenant" }, { value: "ADDON_RENEWAL", label: "Perpanjangan Add-on" }]} placeholder="Pilih sumber" icon={<Building2 size={16} />} />
      </div></GlassCard>
    </> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard icon={Building2} title="Total Langganan" value={data.subscriptionSummary.subscription_count.toLocaleString("id-ID")} description="Company, unit, tenant, dan add-on" />
        <SummaryCard icon={Store} title="Status Aktif" value={data.subscriptionSummary.active_count.toLocaleString("id-ID")} description="Pelanggan yang masih aktif" tone="success" />
        <SummaryCard icon={CircleDollarSign} title="Nilai Berulang Bulanan" value={formatBillingMoney(data.subscriptionSummary.monthly_recurring_value)} description={`${data.subscriptionSummary.attention_count.toLocaleString("id-ID")} perlu perhatian jatuh tempo`} tone={data.subscriptionSummary.attention_count ? "warning" : "info"} />
      </div>
      <GlassCard className="!rounded-3xl !p-4 sm:!p-5"><div className="grid gap-3 md:grid-cols-[minmax(240px,1fr)_210px_210px] md:items-end">
        <TextInput label="Cari pelanggan / paket / penanggung jawab" value={data.subscriptionFilters.search} onChange={(value) => data.setSubscriptionFilters((prev) => ({ ...prev, search: value }))} placeholder="Nama, paket, email..." iconLeft={<Search size={16} />} />
        <SearchableSelect label="Jenis langganan" value={data.subscriptionFilters.entityType} onChange={(value) => data.setSubscriptionFilters((prev) => ({ ...prev, entityType: value }))} options={[{ value: "ALL", label: "Semua jenis" }, { value: "COMPANY", label: "Company" }, { value: "UNIT", label: "Unit Usaha" }, { value: "TENANT", label: "Tenant" }, { value: "ADDON", label: "Add-on" }]} placeholder="Pilih jenis" icon={<Building2 size={16} />} />
        <SearchableSelect label="Status langganan" value={data.subscriptionFilters.status} onChange={(value) => data.setSubscriptionFilters((prev) => ({ ...prev, status: value }))} options={[{ value: "ALL", label: "Semua status" }, { value: "ACTIVE", label: "Aktif" }, { value: "DUE_SOON", label: "Segera Jatuh Tempo" }, { value: "OVERDUE", label: "Jatuh Tempo" }, { value: "INACTIVE", label: "Tidak Aktif" }, { value: "UNBILLED", label: "Belum Ditagihkan" }]} placeholder="Pilih status" icon={<CalendarClock size={16} />} />
      </div></GlassCard>
    </>}

    {invoicePreviewError && <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-200"><AlertTriangle size={16} />{invoicePreviewError}</div>}
    {data.error ? <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-200"><AlertTriangle size={18} className="mt-0.5 shrink-0" /><div className="flex-1"><p className="font-semibold">Data gagal dimuat</p><p className="mt-1">{data.error}</p></div><ActionButton variant="outline" size="sm" onClick={() => void data.reload()}>Coba lagi</ActionButton></div> : data.tab === "invoices" ? <section className="space-y-3"><div><h2 className="flex items-center gap-2 text-base font-bold text-[var(--fg)]"><ReceiptText size={18} className="text-[var(--primary)]" />Daftar Invoice</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Klik baris invoice untuk membukanya sebagai PDF di tab baru.</p></div>{data.invoices.length || data.loading ? <InvoiceTable rows={data.invoices} loading={data.loading} onInvoice={(row) => void openInvoicePdf(row)} /> : <EmptyState variant="dashed" title={data.invoiceFilters.search || data.invoiceFilters.status !== "ALL" ? "Invoice tidak ditemukan" : "Belum ada invoice"} description="Invoice akan tercatat setelah pengguna mengajukan onboarding tenant atau company." />}</section> : <section className="space-y-3"><div><h2 className="flex items-center gap-2 text-base font-bold text-[var(--fg)]"><CalendarClock size={18} className="text-[var(--primary)]" />Daftar Langganan</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Ringkasan periode, nilai paket, tanggal aktif, jatuh tempo, serta status tiap layanan.</p></div>{data.subscriptions.length || data.loading ? <SubscriptionTable rows={data.subscriptions} loading={data.loading} /> : <EmptyState variant="dashed" title={data.subscriptionFilters.search || data.subscriptionFilters.status !== "ALL" || data.subscriptionFilters.entityType !== "ALL" ? "Langganan tidak ditemukan" : "Belum ada langganan"} description="Data langganan tampil setelah company, unit usaha, atau tenant memiliki catatan paket berlangganan." />}</section>}
  </div></AdminGuard>;
}
