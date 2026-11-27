"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Banknote, CalendarDays, CircleDollarSign, FileText, Search, WalletCards } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextInput from "@/components/ui/forms/TextInput";
import ActionButton from "@/components/ui/buttons/ActionButton";
import AdminGuard from "../../../adminGuard";
import { getBillingInvoiceSnapshot } from "../../langganan-tagihan/services/subscription-billing.service";
import { openOnboardingInvoice } from "../../pajak-ppn/utils/onboarding-invoice-pdf";
import { useReceipts } from "../hooks/useReceipts";
import type { SystemReceipt } from "../types/receipt.types";
import { formatReceiptMoney } from "../utils/receipt.format";
import ReceiptTable from "./ReceiptTable";

function toPickerDate(value: string) {
  if (!value) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return undefined;
  return new Date(year, month - 1, day);
}

export default function ReceiptsPage() {
  const router = useRouter();
  const data = useReceipts();
  const [notice, setNotice] = useState("");

  const openInvoice = async (row: SystemReceipt) => {
    if (!row.invoice_available || !row.invoice_id) return;
    setNotice("");
    const previewWindow = window.open("about:blank", "_blank");
    if (!previewWindow) { setNotice("Browser memblokir tab invoice. Izinkan pop-up untuk situs ini, lalu coba lagi."); return; }
    previewWindow.document.title = `Menyiapkan invoice ${row.invoice_no || "penerimaan"}`;
    previewWindow.document.body.textContent = "Menyiapkan PDF invoice…";
    previewWindow.document.body.style.cssText = "margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f6fb;color:#141f37;font:500 15px system-ui,sans-serif";
    try { await openOnboardingInvoice(await getBillingInvoiceSnapshot(row.invoice_id), previewWindow); }
    catch (cause) { previewWindow.close(); setNotice(cause instanceof Error ? cause.message : "Invoice tidak dapat dibuka."); }
  };

  return <AdminGuard><div className="space-y-6">
    <PageHeader title="Penerimaan" subtitle="Pantau uang masuk yang tercatat pada kas dan bank operasional Aruna." icon={Banknote} actions={<ActionButton variant="outline" size="sm" icon={ArrowLeft} onClick={() => router.push("/admin/keuangan")}>Kembali</ActionButton>} />

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard icon={WalletCards} title="Total Penerimaan" value={formatReceiptMoney(data.summary.total_amount)} description="Sesuai filter yang sedang aktif" tone="info" />
      <SummaryCard icon={CalendarDays} title="Penerimaan Bulan Ini" value={formatReceiptMoney(data.summary.amount_this_month)} description="Berdasarkan tanggal pencatatan kas" tone="success" />
      <SummaryCard icon={FileText} title="Langganan & Onboarding" value={Number(data.summary.subscription_receipt_count ?? 0).toLocaleString("id-ID")} description="Pembayaran invoice System" />
      <SummaryCard icon={CircleDollarSign} title="Pembayaran Marketplace" value={Number(data.summary.marketplace_receipt_count ?? 0).toLocaleString("id-ID")} description="Pembayaran pesanan pembeli" />
    </div>

    <GlassCard className="!rounded-3xl !p-4 sm:!p-5"><div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[minmax(0,3fr)_repeat(3,minmax(0,2fr))] lg:items-end">
      <TextInput label="Cari penerimaan" value={data.filters.search} onChange={(value) => data.setFilters((prev) => ({ ...prev, search: value }))} placeholder="Invoice, nama, referensi, akun..." iconLeft={<Search size={16} />} />
      <SearchableSelect label="Sumber penerimaan" value={data.filters.sourceType} onChange={(value) => data.setFilters((prev) => ({ ...prev, sourceType: value }))} options={[{ value: "ALL", label: "Semua penerimaan" }, { value: "SYSTEM_PAYMENT", label: "Langganan & onboarding" }, { value: "MARKETPLACE_PAYMENT", label: "Marketplace" }]} placeholder="Pilih sumber" icon={<Banknote size={16} />} />
      <DatePicker label="Dari tanggal" value={data.filters.dateFrom} maxDate={toPickerDate(data.filters.dateTo)} onChange={(value) => data.setFilters((prev) => ({ ...prev, dateFrom: value ?? "" }))} placeholder="Pilih tanggal awal" />
      <DatePicker label="Sampai tanggal" value={data.filters.dateTo} minDate={toPickerDate(data.filters.dateFrom)} onChange={(value) => data.setFilters((prev) => ({ ...prev, dateTo: value ?? "" }))} placeholder="Pilih tanggal akhir" />
    </div></GlassCard>

    {notice && <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-200"><AlertTriangle size={16} />{notice}</div>}
    {data.error ? <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-200"><AlertTriangle size={18} className="mt-0.5 shrink-0" /><div className="flex-1"><p className="font-semibold">Data penerimaan gagal dimuat</p><p className="mt-1">{data.error}</p></div><ActionButton variant="outline" size="sm" onClick={() => void data.reload()}>Coba lagi</ActionButton></div> : data.rows.length || data.loading ? <section className="space-y-3"><div><h2 className="flex items-center gap-2 text-base font-bold text-[var(--fg)]"><Banknote size={18} className="text-[var(--primary)]" />Daftar Penerimaan</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Penerimaan langganan dan pembayaran marketplace tercatat pada kas/bank System.</p></div><ReceiptTable rows={data.rows} loading={data.loading} pagination={data.pagination} onInvoice={(row) => void openInvoice(row)} onPageChange={data.setPage} /></section> : <EmptyState variant="dashed" title={data.filters.search || data.filters.sourceType !== "ALL" || data.filters.dateFrom || data.filters.dateTo ? "Penerimaan tidak ditemukan" : "Belum ada penerimaan tercatat"} description="Pembayaran pelanggan akan muncul otomatis setelah transaksi berhasil tercatat." />}
  </div></AdminGuard>;
}
