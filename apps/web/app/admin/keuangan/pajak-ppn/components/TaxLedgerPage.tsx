//==================================================================
//apps\web\app\admin\keuangan\pajak-ppn\components\TaxLedgerPage.tsx
//==================================================================
"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, BadgeCheck, CalendarDays, CircleDollarSign, FileText, ReceiptText, Search, WalletCards } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import StatusPill from "@/components/ui/common/StatusPill";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import Drawer from "@/components/Drawer";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import AdminGuard from "../../../adminGuard";
import type { TaxObligation, TaxPaymentForm, TaxPaymentRecord } from "../types/tax-ledger.types";
import { getOnboardingInvoice, getTaxObligation, recordTaxPayment } from "../services/tax-ledger.service";
import { formatTaxDate, formatTaxMoney, statusLabel } from "../utils/tax-ledger.utils";
import { openOnboardingInvoice } from "../utils/onboarding-invoice-pdf";
import { useTaxLedger } from "../hooks/useTaxLedger";
import TaxLedgerTable from "./TaxLedgerTable";

const localDateInputValue = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; };
const freshForm = (): TaxPaymentForm => ({ payment_date: localDateInputValue(), amount: "", billing_code: "", ntpn: "", reference_no: "", receipt_url: "", notes: "" });

export default function TaxLedgerPage() {
  const { filter, setFilter, rows, summary, loading, error, reload } = useTaxLedger();
  const [selected, setSelected] = useState<TaxObligation | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paymentTarget, setPaymentTarget] = useState<TaxObligation | null>(null);
  const [form, setForm] = useState<TaxPaymentForm>(freshForm);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [invoiceError, setInvoiceError] = useState("");

  const openDetail = async (row: TaxObligation) => {
    setSelected(row); setDetailLoading(true);
    try { setSelected(await getTaxObligation(row.id)); }
    catch (cause) { setActionError(cause instanceof Error ? cause.message : "Detail PPN gagal dimuat."); }
    finally { setDetailLoading(false); }
  };
  const openPayment = (row: TaxObligation) => {
    setPaymentTarget(row); setForm({ ...freshForm(), amount: String(Math.round(Number(row.outstanding))) }); setActionError(""); setDrawerOpen(true);
  };
  const openInvoicePreview = async (row: TaxObligation) => {
    setInvoiceError("");
    const previewWindow = window.open("about:blank", "_blank");
    if (!previewWindow) {
      setInvoiceError("Browser memblokir tab invoice. Izinkan pop-up untuk situs ini, lalu coba lagi.");
      return;
    }
    previewWindow.document.title = `Menyiapkan invoice ${row.invoice_no}`;
    previewWindow.document.body.textContent = "Menyiapkan PDF invoice…";
    previewWindow.document.body.style.cssText = "margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f6fb;color:#141f37;font:500 15px system-ui,sans-serif";
    try {
      const invoice = await getOnboardingInvoice(row.id);
      await openOnboardingInvoice(invoice, previewWindow);
    } catch (cause) {
      previewWindow.close();
      setInvoiceError(cause instanceof Error ? cause.message : "Invoice tidak dapat dibuka.");
    }
  };
  const submitPayment = () => {
    if (!paymentTarget || !form.payment_date || Number(form.amount.replace(/\D/g, "")) <= 0) {
      setActionError("Tanggal dan nominal setoran wajib diisi dengan benar."); return;
    }
    setActionError(""); setConfirmOpen(true);
  };
  const confirmPayment = async () => {
    if (!paymentTarget) return;
    setSaving(true); setActionError("");
    try {
      await recordTaxPayment(paymentTarget.id, form);
      setConfirmOpen(false); setDrawerOpen(false); setPaymentTarget(null); setForm(freshForm());
      await reload();
      if (selected) await openDetail(selected);
    } catch (cause) { setActionError(cause instanceof Error ? cause.message : "Pencatatan setoran gagal disimpan."); }
    finally { setSaving(false); }
  };

  const paymentColumns: DataTableColumn<TaxPaymentRecord>[] = useMemo(() => [
    { key: "payment_date", label: "Tanggal Setor", width: 130, render: (row) => formatTaxDate(row.payment_date) },
    { key: "amount", label: "Nominal (Rp)", width: 150, align: "right", render: (row) => formatTaxMoney(row.amount) },
    { key: "ntpn", label: "NTPN", width: 150, render: (row) => row.ntpn || "—" },
    { key: "billing_code", label: "Kode Billing", width: 150, render: (row) => row.billing_code || "—" },
    { key: "reference_no", label: "Referensi", width: 180, render: (row) => row.reference_no || "—" },
    { key: "recorded_by", label: "Dicatat oleh", width: 150, render: (row) => row.recorded_by || "—" },
    { key: "receipt_url", label: "Bukti", width: 100, render: (row) => row.receipt_url ? <a className="font-semibold text-[var(--brand-primary)] underline" href={row.receipt_url} target="_blank" rel="noreferrer">Lihat bukti</a> : "—" },
  ], []);

  return <AdminGuard><div className="space-y-6">
    <PageHeader title="Pajak & Setoran" highlight="PPN" subtitle="Pantau PPN dari invoice onboarding yang sudah dibayar dan catat setoran pajak ke negara." icon={ReceiptText} />

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard icon={FileText} title="Catatan Kewajiban" value={summary.obligation_count.toLocaleString("id-ID")} description="Rincian pajak dari invoice terbayar" />
      <SummaryCard icon={WalletCards} title="Total PPN Terutang" value={formatTaxMoney(summary.total_tax)} description={`${summary.open_count.toLocaleString("id-ID")} catatan belum lunas`} tone="warning" />
      <SummaryCard icon={CircleDollarSign} title="Total Disetor" value={formatTaxMoney(summary.total_paid)} description="Akumulasi pembayaran setoran" tone="success" />
      <SummaryCard icon={BadgeCheck} title="Sisa Kewajiban" value={formatTaxMoney(summary.outstanding)} description="PPN yang belum disetorkan" tone={summary.outstanding > 0 ? "danger" : "success"} />
    </div>

    <GlassCard className="!rounded-3xl !p-4 sm:!p-5">
      <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_190px_210px] md:items-end">
        <TextInput label="Cari invoice / wajib pajak / NTPN" value={filter.search} onChange={(value) => setFilter((prev) => ({ ...prev, search: value }))} placeholder="Nomor invoice, nama, email..." iconLeft={<Search size={16} />} />
        <label className="block text-xs font-semibold text-[var(--text-soft)]">Masa pajak<input type="month" value={filter.period} onChange={(event) => setFilter((prev) => ({ ...prev, period: event.target.value }))} className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 text-sm text-[var(--fg)] outline-none focus:border-[var(--primary)]" /></label>
        <SearchableSelect label="Status setoran" value={filter.status} onChange={(value) => setFilter((prev) => ({ ...prev, status: value }))} options={[{ value: "ALL", label: "Semua status" }, { value: "OPEN", label: "Belum disetor" }, { value: "PARTIAL", label: "Dibayar sebagian" }, { value: "SETTLED", label: "Lunas" }]} placeholder="Pilih status" icon={<CalendarDays size={16} />} />
      </div>
    </GlassCard>

    {error ? <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-200"><AlertTriangle size={18} className="mt-0.5 shrink-0" /><div><p className="font-semibold">Daftar PPN gagal dimuat</p><p className="mt-1">{error}</p><ActionButton className="mt-3" variant="outline" size="sm" onClick={() => void reload()}>Coba lagi</ActionButton></div></div> : rows.length || loading ? <section className="space-y-3"><div><h2 className="flex items-center gap-2 text-base font-bold text-[var(--fg)]"><ReceiptText size={18} className="text-[var(--primary)]" />Daftar Kewajiban PPN</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Satu baris mewakili satu jenis pajak pada invoice onboarding terbayar. Klik ikon invoice untuk membuka PDF di tab baru, lalu unduh dari viewer.</p></div>{invoiceError && <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2 text-xs text-red-700 dark:text-red-200">{invoiceError}</p>}<TaxLedgerTable rows={rows} loading={loading} onDetail={(row) => void openDetail(row)} onPay={openPayment} onInvoice={(row) => void openInvoicePreview(row)} /></section> : <EmptyState variant="dashed" title={filter.search || filter.period || filter.status !== "ALL" ? "Catatan tidak ditemukan" : "Belum ada PPN tercatat"} description="Kewajiban PPN akan tercatat setelah invoice onboarding dengan pajak dibayar." />}

    <Drawer open={drawerOpen} onClose={() => !saving && setDrawerOpen(false)} title="Catat Setoran PPN" description="Catat pembayaran PPN untuk invoice ini. Setoran sebagian diperbolehkan." size="lg" closeOnOverlayClick={!saving} closeOnEscape={!saving}
      footer={<div className="flex w-full gap-2"><ActionButton variant="outline" disabled={saving} onClick={() => setDrawerOpen(false)} className="w-full">Batal</ActionButton><ActionButton disabled={saving} onClick={submitPayment} className="w-full"><CircleDollarSign size={16} />Tinjau Setoran</ActionButton></div>}>
      {paymentTarget && <div className="space-y-4">
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-soft)]">Invoice · {paymentTarget.invoice_no}</p><p className="mt-1 text-sm font-semibold text-[var(--fg)]">{paymentTarget.payer_name || "Wajib Pajak"}</p><p className="text-xs text-[var(--text-soft)]">{paymentTarget.tax_name} · {Number(paymentTarget.tax_rate).toLocaleString("id-ID")}%</p></div><StatusPill status={paymentTarget.status === "PARTIAL" ? "warning" : "neutral"} label={`Sisa ${formatTaxMoney(paymentTarget.outstanding)}`} size="xs" variant="soft" /></div></div>
        <DatePicker label="Tanggal setor" value={form.payment_date} onChange={(value) => setForm((prev) => ({ ...prev, payment_date: value || "" }))} required />
        <TextInput label="Nominal setoran (Rp)" value={form.amount} onChange={(value) => setForm((prev) => ({ ...prev, amount: value.replace(/\D/g, "") }))} format="thousand" inputMode="numeric" placeholder="0" iconLeft={<CircleDollarSign size={16} />} className="text-right tabular-nums" required helperText="Nominal tidak boleh melebihi sisa kewajiban." />
        <div className="grid gap-4 sm:grid-cols-2"><TextInput label="Kode billing" value={form.billing_code} onChange={(value) => setForm((prev) => ({ ...prev, billing_code: value }))} placeholder="Opsional" /><TextInput label="NTPN" value={form.ntpn} onChange={(value) => setForm((prev) => ({ ...prev, ntpn: value }))} placeholder="Nomor transaksi penerimaan negara" /></div>
        <TextInput label="Nomor referensi" value={form.reference_no} onChange={(value) => setForm((prev) => ({ ...prev, reference_no: value }))} placeholder="Referensi bank / bukti transfer" />
        <TextInput label="Tautan bukti setor" value={form.receipt_url} onChange={(value) => setForm((prev) => ({ ...prev, receipt_url: value }))} placeholder="https://... (opsional)" />
        <TextAreaInput label="Catatan" value={form.notes} onChange={(value) => setForm((prev) => ({ ...prev, notes: value }))} rows={2} placeholder="Catatan tambahan (opsional)" />
        {actionError && <p role="alert" className="text-sm text-red-600">{actionError}</p>}
      </div>}
    </Drawer>

    <BaseModal open={confirmOpen} onClose={() => !saving && setConfirmOpen(false)} title="Konfirmasi Setoran PPN" subtitle="Pastikan data pembayaran dan referensi setoran sudah benar." icon={<CircleDollarSign size={18} />} size="sm" role="alertdialog" closeOnOverlay={!saving} closeOnEsc={!saving}
      footer={<div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end"><ActionButton variant="outline" disabled={saving} onClick={() => setConfirmOpen(false)} className="w-full sm:w-auto">Periksa lagi</ActionButton><ActionButton loading={saving} disabled={saving} onClick={() => void confirmPayment()} className="w-full sm:w-auto">Simpan Setoran</ActionButton></div>}>
      {paymentTarget && <div className="space-y-2 text-sm"><p>Invoice <strong>{paymentTarget.invoice_no}</strong></p><p>Nominal setor <strong>{formatTaxMoney(form.amount.replace(/\D/g, ""))}</strong></p><p>Tanggal <strong>{formatTaxDate(form.payment_date)}</strong></p><p className="text-xs text-[var(--text-soft)]">Catatan ini akan memperbarui jumlah disetor dan sisa kewajiban PPN.</p>{actionError && <p role="alert" className="text-sm text-red-600">{actionError}</p>}</div>}
    </BaseModal>

    <BaseModal open={Boolean(selected)} onClose={() => setSelected(null)} title="Rincian Kewajiban PPN" subtitle={selected?.invoice_no} icon={<ReceiptText size={18} />} size="xl" scroll="modal">
      {selected && <div className="space-y-5">
        {detailLoading ? <p className="py-10 text-center text-sm text-[var(--text-soft)]">Memuat rincian...</p> : <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[["Wajib pajak", selected.payer_name || "Belum tercatat"], ["Masa pajak", formatTaxDate(selected.period_start)], ["Tarif", `${Number(selected.tax_rate).toLocaleString("id-ID")}%`], ["Status", statusLabel(selected.status)]].map(([label, value]) => <div key={label} className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3"><p className="text-[10px] text-[var(--text-soft)]">{label}</p><p className="mt-1 text-sm font-semibold text-[var(--fg)]">{value}</p></div>)}</div>
          <div className="grid gap-4 sm:grid-cols-3"><div><p className="text-xs text-[var(--text-soft)]">Dasar pengenaan</p><p className="mt-1 font-semibold">{formatTaxMoney(selected.tax_base)}</p></div><div><p className="text-xs text-[var(--text-soft)]">PPN terutang</p><p className="mt-1 font-semibold">{formatTaxMoney(selected.amount)}</p></div><div><p className="text-xs text-[var(--text-soft)]">Sudah disetor · sisa</p><p className="mt-1 font-semibold">{formatTaxMoney(selected.amount_paid)} · {formatTaxMoney(selected.outstanding)}</p></div></div>
          <div className="space-y-1 text-xs text-[var(--text-soft)]"><p>Email: {selected.payer_email || "Belum tercatat"}</p><p>Invoice dibayar: {formatTaxDate(selected.invoice_paid_at)}</p><p>Sumber: {selected.source_type === "COMPANY_ONBOARDING" ? "Onboarding Company" : selected.source_type}</p></div>
          <section className="space-y-2"><div><h3 className="text-sm font-bold">Riwayat Setoran</h3><p className="text-xs text-[var(--text-soft)]">Setiap pembayaran sebagian atau pelunasan dicatat sebagai baris terpisah.</p></div><DataTable columns={paymentColumns} data={selected.payments || []} getRowKey={(row) => row.id} minWidth={820} emptyText="Belum ada setoran untuk kewajiban ini." /></section>
          {Number(selected.outstanding) > 0 && <div className="flex justify-end"><ActionButton onClick={() => { setSelected(null); openPayment(selected); }}>Catat Setoran</ActionButton></div>}
        </>}
      </div>}
    </BaseModal>
  </div></AdminGuard>;
}
