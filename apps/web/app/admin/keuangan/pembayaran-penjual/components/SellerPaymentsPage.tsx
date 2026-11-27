"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarDays,
  Check,
  Clock3,
  Landmark,
  Search,
  Store,
  Wallet,
} from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import TextInput from "@/components/ui/forms/TextInput";
import Drawer from "@/components/Drawer";
import BaseModal from "@/components/modals/BaseModal";
import AdminGuard from "../../../adminGuard";
import { useSellerPayments } from "../hooks/useSellerPayments";
import type { SellerAllocation, SellerPaymentRow, SettlementRow } from "../types/seller-payments.types";

type PaymentsTab = "pending" | "history";

function amount(value: number | string | null | undefined) {
  const parsed = Number(value ?? 0);
  return Math.round(Number.isFinite(parsed) ? parsed : 0).toLocaleString("id-ID");
}

function date(value: string | null | undefined) {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value
    : new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(parsed);
}

function dateRange(start: string, end: string) {
  return `${date(start)} – ${date(end)}`;
}

function sellerKind(type: string) {
  return type === "TENANT" ? "Tenant / Toko" : "Unit Usaha Company";
}

function sellerLabel(row: { seller_name: string; parent_name?: string | null }) {
  return [row.seller_name, row.parent_name].filter(Boolean).join(" · ");
}

function Pagination({ page, pageCount, total, onChange }: { page: number; pageCount: number; total: number; onChange: (page: number) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] px-4 py-3">
      <p className="text-xs text-[var(--text-soft)]">Halaman {page} dari {pageCount} · {total.toLocaleString("id-ID")} data</p>
      <div className="flex items-center gap-2">
        <ActionButton variant="outline" size="xs" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => onChange(page - 1)}><ArrowLeft size={14} /></ActionButton>
        <ActionButton variant="outline" size="xs" aria-label="Halaman berikutnya" disabled={page >= pageCount} onClick={() => onChange(page + 1)}><ArrowRight size={14} /></ActionButton>
      </div>
    </div>
  );
}

export default function SellerPaymentsPage() {
  const data = useSellerPayments();
  const [tab, setTab] = useState<PaymentsTab>("pending");
  const [cashAccountId, setCashAccountId] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const selectedAccount = data.accounts.find((account) => account.id === cashAccountId);
  const totalPayable = Number(data.selected?.payable_amount ?? 0);
  const canRequestPayment = Boolean(
    data.selected &&
    selectedAccount &&
    data.allocations.length > 0 &&
    data.selected.bank_account_number &&
    Number(selectedAccount.balance) >= totalPayable &&
    !data.detailLoading &&
    !data.actionLoading,
  );

  const pendingColumns = useMemo<DataTableColumn<SellerPaymentRow>[]>(() => [
    {
      key: "seller_name", label: "Penjual", width: 260, headerClassName: "pl-5", cellClassName: "pl-5",
      render: (row) => <div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Store size={18} /></span><span className="min-w-0"><span className="block truncate text-sm font-semibold text-[var(--fg)]">{row.seller_name}</span><span className="mt-0.5 block truncate text-[11px] text-[var(--text-soft)]">{row.parent_name || sellerKind(row.seller_type)}</span></span></div>,
    },
    { key: "period_start", label: "Periode Pesanan", width: 190, render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{dateRange(row.period_start, row.period_end)}</span> },
    { key: "order_count", label: "Pesanan", width: 100, align: "center", render: (row) => <span className="font-semibold tabular-nums">{Number(row.order_count).toLocaleString("id-ID")}</span> },
    { key: "bank_account_number", label: "Rekening Tujuan", width: 220, render: (row) => <span className="block min-w-0"><span className="block truncate text-xs font-semibold text-[var(--fg)]">{row.bank_name || "Bank belum tercatat"}</span><span className="mt-0.5 block truncate text-[11px] text-[var(--text-soft)]">{row.bank_account_number || "Lengkapi rekening penjual"}{row.bank_account_holder ? ` · ${row.bank_account_holder}` : ""}</span></span> },
    { key: "payable_amount", label: "Dibayarkan (Rp)", width: 170, align: "right", headerClassName: "pr-5", cellClassName: "pr-5", render: (row) => <span className="whitespace-nowrap text-sm font-bold tabular-nums text-[var(--fg)]">{amount(row.payable_amount)}</span> },
  ], []);

  const historyColumns = useMemo<DataTableColumn<SettlementRow>[]>(() => [
    { key: "settlement_no", label: "Referensi", width: 210, headerClassName: "pl-5", cellClassName: "pl-5", render: (row) => <span className="font-semibold text-[var(--primary)]">{row.settlement_no}</span> },
    { key: "seller_name", label: "Penjual", width: 250, render: (row) => <span className="block min-w-0"><span className="block truncate text-xs font-semibold text-[var(--fg)]">{row.seller_name}</span><span className="mt-0.5 block truncate text-[11px] text-[var(--text-soft)]">{row.parent_name || sellerKind(row.seller_type)}</span></span> },
    { key: "settlement_date", label: "Tanggal", width: 140, render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{date(row.settlement_date)}</span> },
    { key: "source_account", label: "Sumber Dana", width: 190, render: (row) => <span className="truncate text-xs text-[var(--text-soft)]">{row.source_account || "—"}</span> },
    { key: "transfer_reference", label: "Rekening Tujuan", width: 220, render: (row) => <span className="block min-w-0"><span className="block truncate text-xs font-medium">{row.bank_name || "Bank"} · {row.bank_account_number || "—"}</span><span className="mt-0.5 block truncate text-[11px] text-[var(--text-soft)]">{row.bank_account_holder || "—"}</span></span> },
    { key: "amount", label: "Dibayarkan (Rp)", width: 165, align: "right", headerClassName: "pr-5", cellClassName: "pr-5", render: (row) => <span className="whitespace-nowrap font-bold tabular-nums">{amount(row.amount)}</span> },
  ], []);

  const allocationColumns = useMemo<DataTableColumn<SellerAllocation>[]>(() => [
    { key: "order_number", label: "Pesanan", width: 150, headerClassName: "pl-4", cellClassName: "pl-4", render: (row) => <span className="font-semibold text-[var(--fg)]">{row.order_number}</span> },
    { key: "customer_name", label: "Pembeli", width: 160, render: (row) => <span className="truncate text-xs text-[var(--text-soft)]">{row.customer_name || "—"}</span> },
    { key: "eligible_at", label: "Selesai", width: 130, render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{date(row.eligible_at || row.created_at)}</span> },
    { key: "product_subtotal", label: "Nilai Produk (Rp)", width: 145, align: "right", render: (row) => <span className="tabular-nums">{amount(row.product_subtotal)}</span> },
    { key: "marketplace_fee_amount", label: "Biaya Marketplace (Rp)", width: 170, align: "right", render: (row) => <span className="tabular-nums">{amount(row.marketplace_fee_amount)}</span> },
    { key: "seller_payable_amount", label: "Hak Penjual (Rp)", width: 145, align: "right", headerClassName: "pr-4", cellClassName: "pr-4", render: (row) => <span className="font-semibold tabular-nums">{amount(row.seller_payable_amount)}</span> },
  ], []);

  const summaryCards = tab === "pending"
    ? [
        { icon: Wallet, title: "Menunggu Dibayar", value: `Rp ${amount(data.summary.payable_total)}`, description: "Total hak penjual pada rekap aktif", tone: "warning" as const },
        { icon: Store, title: "Penjual Menunggu", value: data.summary.seller_count.toLocaleString("id-ID"), description: "Dikelompokkan per penjual dan minggu", tone: "info" as const },
        { icon: CalendarDays, title: "Pesanan Selesai", value: data.summary.order_count.toLocaleString("id-ID"), description: "Pesanan terkirim atau selesai", tone: "success" as const },
        { icon: AlertCircle, title: "Rekening Belum Lengkap", value: data.summary.missing_bank_count.toLocaleString("id-ID"), description: "Perlu dilengkapi sebelum pembayaran", tone: (data.summary.missing_bank_count ? "warning" : "neutral") as const },
      ]
    : [
        { icon: Banknote, title: "Total Dibayarkan", value: `Rp ${amount(data.historySummary.settled_total)}`, description: "Akumulasi pembayaran yang tercatat", tone: "success" as const },
        { icon: BadgeCheck, title: "Pembayaran Tercatat", value: data.historySummary.settlement_count.toLocaleString("id-ID"), description: "Transfer penjual yang sudah dikonfirmasi", tone: "info" as const },
        { icon: Store, title: "Pembayaran di Halaman", value: data.history.length.toLocaleString("id-ID"), description: "Maksimal 25 transaksi per halaman", tone: "neutral" as const },
        { icon: CalendarDays, title: "Pembayaran Terbaru", value: data.history[0] ? date(data.history[0].settlement_date) : "—", description: "Tanggal terakhir pada daftar riwayat", tone: "neutral" as const },
      ];

  const openPayment = async (row: SellerPaymentRow) => {
    setCashAccountId("");
    await data.openDetail(row);
  };

  const closeDrawer = () => {
    if (data.actionLoading) return;
    setConfirmOpen(false);
    data.closeDetail();
    setCashAccountId("");
  };

  const confirmPayment = async () => {
    if (!data.selected || !cashAccountId) return;
    const ok = await data.settle({
      seller_type: data.selected.seller_type,
      seller_id: data.selected.seller_id,
      period_start: data.selected.period_start,
      cash_account_id: cashAccountId,
    });
    if (ok) {
      setConfirmOpen(false);
      setCashAccountId("");
    }
  };

  return <AdminGuard><div className="space-y-6 pb-28">
    <PageHeader title="Pembayaran Penjual" subtitle="Kelola pembayaran hak penjual dari pesanan marketplace yang telah selesai." icon={ArrowDownToLine} />

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {summaryCards.map((card) => <SummaryCard key={card.title} icon={card.icon} title={card.title} value={card.value} description={card.description} tone={card.tone} />)}
    </div>

    {data.success && <div role="status" className="flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-200"><BadgeCheck size={18} className="shrink-0" /><span>{data.success}</span></div>}

    <SegmentedControl<PaymentsTab>
      ariaLabel="Tampilan pembayaran penjual"
      value={tab}
      onChange={setTab}
      options={[
        { value: "pending", label: "Rekap Menunggu", icon: <Clock3 size={16} /> },
        { value: "history", label: "Riwayat Pembayaran", icon: <BadgeCheck size={16} /> },
      ]}
    />

    <GlassCard className="!rounded-3xl !p-4 sm:!p-5">
      <div className="grid gap-3 md:grid-cols-[minmax(240px,1fr)_auto] md:items-end">
        <TextInput label={tab === "pending" ? "Cari penjual" : "Cari pembayaran"} value={data.filters.search} onChange={data.setSearch} placeholder={tab === "pending" ? "Nama penjual, perusahaan, rekening..." : "Nomor referensi atau nama penjual..."} iconLeft={<Search size={16} />} />
        <p className="pb-2 text-xs text-[var(--text-soft)]">{tab === "pending" ? "Rekap mingguan hanya berisi pesanan yang sudah diterima atau selesai." : "Riwayat pembayaran yang sudah dikonfirmasi admin."}</p>
      </div>
    </GlassCard>

    {data.error && <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-200"><AlertCircle size={18} className="mt-0.5 shrink-0" /><div className="flex-1"><p className="font-semibold">Data pembayaran penjual gagal dimuat</p><p className="mt-1">{data.error}</p></div><ActionButton variant="outline" size="sm" onClick={() => void data.reload()}>Coba lagi</ActionButton></div>}

    {!data.error && tab === "pending" && <section className="space-y-3">
      <div><h2 className="flex items-center gap-2 text-base font-bold text-[var(--fg)]"><Clock3 size={18} className="text-[var(--primary)]" />Rekap Hak Penjual</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Pilih satu rekap untuk melihat rincian pesanan dan memilih rekening System sebagai sumber pembayaran.</p></div>
      <DataTable columns={pendingColumns} data={data.rows} loading={data.loading} getRowKey={(row) => `${row.seller_type}-${row.seller_id}-${row.period_start}`} onRowClick={(row) => void openPayment(row)} minWidth={980} emptyText="Belum ada hak penjual yang siap dibayarkan." />
      <Pagination page={data.pagination.page} pageCount={data.pagination.page_count} total={data.pagination.total} onChange={data.setPage} />
    </section>}

    {!data.error && tab === "history" && <section className="space-y-3">
      <div><h2 className="flex items-center gap-2 text-base font-bold text-[var(--fg)]"><BadgeCheck size={18} className="text-[var(--primary)]" />Pembayaran Tercatat</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Pembayaran yang sudah dikonfirmasi tercatat di riwayat dan buku kas System.</p></div>
      <DataTable columns={historyColumns} data={data.history} loading={data.loading} getRowKey={(row) => row.id} minWidth={1080} emptyText="Belum ada pembayaran penjual yang tercatat." />
      <Pagination page={data.historyPagination.page} pageCount={data.historyPagination.page_count} total={data.historyPagination.total} onChange={data.setHistoryPage} />
    </section>}

    <Drawer
      open={Boolean(data.selected)}
      onClose={closeDrawer}
      title="Pembayaran Hak Penjual"
      description="Tinjau rekap pesanan, rekening tujuan, dan pilih rekening System yang menjadi sumber dana."
      size="xl"
      closeOnOverlayClick={!data.actionLoading}
      closeOnEscape={!data.actionLoading}
      contentClassName="!px-4 sm:!px-5"
      footer={data.selected ? <div className="space-y-3">
        {data.actionError && <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs text-red-700 dark:text-red-200">{data.actionError}</p>}
        <div className="grid grid-cols-2 gap-3">
          <ActionButton variant="outline" fullWidth disabled={data.actionLoading} onClick={closeDrawer}>Kembali</ActionButton>
          <ActionButton fullWidth disabled={!canRequestPayment} onClick={() => setConfirmOpen(true)}><Check size={16} />Konfirmasi Pembayaran</ActionButton>
        </div>
      </div> : undefined}
    >
      {data.selected && <div className="space-y-5">
        {data.detailLoading ? <div className="py-12 text-center text-sm text-[var(--text-soft)]">Memuat rincian rekap…</div> : <>
          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">{sellerKind(data.selected.seller_type)}</p><h3 className="mt-1 truncate text-lg font-bold text-[var(--fg)]">{data.selected.seller_name}</h3>{data.selected.parent_name && <p className="mt-0.5 text-xs text-[var(--text-soft)]">{data.selected.parent_name}</p>}</div>
              <StatusPill status="warning" label="Menunggu pembayaran" size="sm" variant="soft" />
            </div>
            <div className="mt-4 grid gap-3 border-t border-[var(--border-soft)] pt-3 sm:grid-cols-3">
              <div><p className="text-[10px] text-[var(--text-soft)]">Periode rekap</p><p className="mt-1 text-xs font-semibold">{dateRange(data.selected.period_start, data.selected.period_end)}</p></div>
              <div><p className="text-[10px] text-[var(--text-soft)]">Jumlah pesanan</p><p className="mt-1 text-xs font-semibold">{Number(data.selected.order_count).toLocaleString("id-ID")} pesanan</p></div>
              <div><p className="text-[10px] text-[var(--text-soft)]">Total hak penjual</p><p className="mt-1 text-sm font-bold tabular-nums text-[var(--primary)]">Rp {amount(data.selected.payable_amount)}</p></div>
            </div>
          </div>

          <section className="space-y-2">
            <div className="flex items-center gap-2"><Landmark size={16} className="text-[var(--primary)]" /><h4 className="text-sm font-bold">Rekening tujuan penjual</h4></div>
            <div className="rounded-2xl border border-[var(--border-soft)] p-4">
              <p className="text-xs font-semibold text-[var(--fg)]">{data.selected.bank_name || "Nama bank belum tercatat"}</p>
              <p className="mt-1 text-sm font-bold tracking-wide text-[var(--fg)]">{data.selected.bank_account_number || "Nomor rekening belum dilengkapi"}</p>
              <p className="mt-1 text-xs text-[var(--text-soft)]">Atas nama {data.selected.bank_account_holder || "belum tercatat"}</p>
            </div>
          </section>

          <section className="space-y-2">
            <div className="flex items-center gap-2"><Banknote size={16} className="text-[var(--primary)]" /><h4 className="text-sm font-bold">Sumber dana System</h4></div>
            <SearchableSelect
              label="Pilih rekening sumber dana"
              value={cashAccountId}
              onChange={setCashAccountId}
              options={data.accounts.map((account) => ({ value: account.id, label: `${account.bank_name || account.account_name} · ${account.account_number || "Nomor rekening tidak tersedia"} · Saldo Rp ${amount(account.balance)}` }))}
              placeholder="Pilih rekening System"
              searchPlaceholder="Cari rekening System…"
              emptyMessage="Tidak ada rekening System aktif."
              icon={<Wallet size={16} />}
              disabled={data.detailLoading || data.accounts.length === 0}
            />
            {selectedAccount && <p className="text-[11px] text-[var(--text-soft)]">Saldo tersedia: <span className="font-semibold tabular-nums">Rp {amount(selectedAccount.balance)}</span></p>}
            {selectedAccount && Number(selectedAccount.balance) < totalPayable && <p className="text-xs text-red-600">Saldo rekening ini tidak mencukupi untuk membayar rekap.</p>}
            <p className="text-[11px] leading-5 text-[var(--text-soft)]">Tanggal dan nomor referensi dibuat otomatis oleh sistem. Pencatatan ini mengurangi saldo kas setelah admin mengonfirmasi transfer bank telah berhasil.</p>
          </section>

          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2"><h4 className="text-sm font-bold">Rincian pesanan dalam rekap</h4><span className="text-[11px] text-[var(--text-soft)]">{data.allocations.length} pesanan</span></div>
            <DataTable columns={allocationColumns} data={data.allocations} getRowKey={(row) => row.id} minWidth={850} loading={data.detailLoading} emptyText="Tidak ada pesanan yang siap dibayarkan pada periode ini." />
            <div className="flex items-center justify-between rounded-xl bg-[var(--surface-soft)] px-3 py-2.5 text-xs"><span className="text-[var(--text-soft)]">Total yang ditransfer</span><span className="font-bold tabular-nums text-[var(--fg)]">Rp {amount(data.selected.payable_amount)}</span></div>
          </section>
        </>}
      </div>}
    </Drawer>

    <BaseModal
      open={confirmOpen}
      onClose={() => { if (!data.actionLoading) setConfirmOpen(false); }}
      title="Konfirmasi pembayaran penjual"
      subtitle="Pastikan transfer melalui bank sudah berhasil sebelum mencatat pembayaran ini."
      icon={<BadgeCheck size={18} />}
      size="md"
      role="alertdialog"
      closeOnOverlay={!data.actionLoading}
      closeOnEsc={!data.actionLoading}
      footer={<div className="grid grid-cols-2 gap-3"><ActionButton variant="outline" disabled={data.actionLoading} onClick={() => setConfirmOpen(false)} fullWidth>Kembali</ActionButton><ActionButton disabled={!canRequestPayment} loading={data.actionLoading} onClick={() => void confirmPayment()} fullWidth><Check size={16} />Transfer berhasil</ActionButton></div>}
    >
      {data.selected && <div className="space-y-3 text-sm">
        <p className="text-[var(--text-soft)]">Anda akan mencatat pembayaran untuk <strong className="text-[var(--fg)]">{sellerLabel(data.selected)}</strong>.</p>
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
          <div className="flex justify-between gap-4"><span className="text-[var(--text-soft)]">Jumlah</span><strong className="tabular-nums">Rp {amount(data.selected.payable_amount)}</strong></div>
          <div className="mt-2 flex justify-between gap-4"><span className="text-[var(--text-soft)]">Sumber dana</span><strong className="text-right">{selectedAccount?.bank_name || selectedAccount?.account_name || "—"}</strong></div>
          <div className="mt-2 flex justify-between gap-4"><span className="text-[var(--text-soft)]">Rekening tujuan</span><strong className="text-right">{data.selected.bank_name || "—"} · {data.selected.bank_account_number || "—"}</strong></div>
        </div>
        <p className="text-xs leading-5 text-[var(--text-soft)]">Setelah dicatat, saldo rekening System akan berkurang dan pesanan pada periode ini ditandai sudah dibayar. Pastikan transfer eksternal benar-benar sukses.</p>
      </div>}
    </BaseModal>
  </div></AdminGuard>;
}
