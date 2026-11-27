"use client";

import { useState } from "react";
import { CheckCircle2, CircleAlert, Landmark, Plus, ReceiptText, RotateCcw, Save } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import BaseModal from "@/components/modals/BaseModal";
import Drawer from "@/components/Drawer";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import CompanyCapitalForm from "../../components/company/CompanyCapitalForm";
import CompanyCapitalSummary from "../../components/company/CompanyCapitalSummary";
import CompanyCapitalTable from "../../components/company/CompanyCapitalTable";
import useCompanyCapital from "../../hooks/useCompanyCapital";
import type { EquityItem } from "../../types/equity.types";
import { isCompanyCapitalFormComplete } from '../../utils/company-capital.utils';
import { cancelCompanyEquityTransaction, correctCompanyEquityTransaction } from '../../services/equity-transactions.service';

type Notice = {
  title: string;
  description: string;
  tone: "success" | "danger";
};

const formatRupiah = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
const getActionErrorMessage = (error: unknown, fallback: string) => {
  const responseMessage = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
  return Array.isArray(responseMessage)
    ? responseMessage.join(", ")
    : responseMessage || (error instanceof Error ? error.message : fallback);
};

export default function CompanyCapitalScreen() {
  const modal = useCompanyCapital();
  const [detail, setDetail] = useState<EquityItem | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [correcting, setCorrecting] = useState<EquityItem | null>(null);
  const [correctionPartyId, setCorrectionPartyId] = useState("");
  const [correctionDescription, setCorrectionDescription] = useState("");
  const [cancelTarget, setCancelTarget] = useState<EquityItem | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [actionBusy, setActionBusy] = useState(false);

  const requestSubmit = () => {
    const { form } = modal;
    if (!isCompanyCapitalFormComplete(form)) {
      setNotice({
        title: "Data belum lengkap",
        description: "Lengkapi tanggal, pemilik atau investor, akun kas, dan nominal transaksi.",
        tone: "danger",
      });
      return;
    }
    setConfirmSubmit(true);
  };

  const submit = async () => {
    try {
      await modal.submit();
      setConfirmSubmit(false);
      setNotice({
        title: "Transaksi tersimpan",
        description: "Data modal atau investasi berhasil dicatat dan saldo akun kas telah diperbarui.",
        tone: "success",
      });
    } catch (error: unknown) {
      const responseMessage = (error as { response?: { data?: { message?: string | string[] } } })
        ?.response?.data?.message;
      setConfirmSubmit(false);
      setNotice({
        title: "Transaksi gagal disimpan",
        description: Array.isArray(responseMessage)
          ? responseMessage.join(", ")
          : responseMessage || (error instanceof Error ? error.message : "Periksa data transaksi lalu coba lagi."),
        tone: "danger",
      });
    }
  };

  const closeNotice = () => setNotice(null);

  const openCorrection = (item: EquityItem) => {
    setCorrecting(item);
    setCorrectionPartyId(item.partyId || "");
    setCorrectionDescription(item.description || "");
  };

  const saveCorrection = async () => {
    if (!correcting) return;
    setActionBusy(true);
    try {
      await correctCompanyEquityTransaction(correcting.id, {
        party_id: correctionPartyId || null,
        description: correctionDescription.trim() || null,
      });
      setCorrecting(null);
      await modal.load();
      setNotice({ title: "Koreksi tersimpan", description: "Pemilik/investor dan keterangan transaksi berhasil diperbarui. Nilai serta saldo kas tidak berubah.", tone: "success" });
    } catch (error: unknown) {
      setNotice({ title: "Koreksi gagal", description: getActionErrorMessage(error, "Periksa kembali data koreksi."), tone: "danger" });
    } finally {
      setActionBusy(false);
    }
  };

  const cancelTransaction = async () => {
    if (!cancelTarget || !cancelReason.trim()) return;
    setActionBusy(true);
    try {
      await cancelCompanyEquityTransaction(cancelTarget.id, cancelReason.trim());
      setCancelTarget(null);
      setCancelReason("");
      await modal.load();
      setNotice({ title: "Transaksi dibatalkan", description: "Transaksi balik sudah dicatat dan saldo kas diperbarui. Transaksi awal tetap tersimpan untuk audit.", tone: "success" });
    } catch (error: unknown) {
      setNotice({ title: "Pembatalan gagal", description: getActionErrorMessage(error, "Transaksi belum dapat dibatalkan."), tone: "danger" });
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="space-y-6 px-2 pb-28 text-[var(--fg)]">
      <PageHeader
        title="Modal & Investasi"
        subtitle="Kelola modal awal, tambahan modal, dan investasi pemilik perusahaan."
        icon={<Landmark size={24} />}
        className="mt-6"
      />

      <CompanyCapitalSummary
        totalModalAwal={modal.totalModalAwal}
        totalInvestasi={modal.totalInvestasi}
        totalInvestasiPemilik={modal.totalInvestasiPemilik}
        totalKeseluruhan={modal.totalKeseluruhan}
      />

      {modal.error && !modal.loading ? (
        <EmptyState
          title="Data modal belum dapat dimuat"
          description={modal.error}
          actionLabel="Muat Ulang"
          onAction={() => void modal.load()}
        />
      ) : !modal.loading && modal.accounts.length === 0 ? (
        <EmptyState
          title="Belum ada transaksi modal"
          description="Catat modal awal, tambahan modal, atau investasi pemilik untuk mulai membangun riwayat."
        />
      ) : (
        <CompanyCapitalTable
          items={modal.accounts}
          loading={modal.loading}
          onDetail={setDetail}
          onCorrect={openCorrection}
          onCancel={(item) => { setCancelTarget(item); setCancelReason(""); }}
        />
      )}

      <StickyActionCard
          icon={<ReceiptText size={18} />}
          title="Pencatatan Modal"
          description="Catat modal awal, tambahan modal, atau investasi pemilik."
          action={
            <ActionButton icon={Plus} onClick={modal.openCreate}>
              Catat Modal
            </ActionButton>
          }
      />

      <Drawer
          open={modal.openForm}
          onClose={() => !modal.saving && modal.closeForm()}
          title="Catat Modal & Investasi"
          description="Transaksi yang disimpan akan menambah saldo akun kas dan menjadi bagian dari riwayat ekuitas."
          size="lg"
          contentClassName="px-4 pb-6 pt-4 sm:px-5"
          footer={(
            <div className="grid w-full grid-cols-2 gap-3">
              <ActionButton
                icon={RotateCcw}
                fullWidth
                variant="outline"
                onClick={modal.closeForm}
                disabled={modal.saving}
              >
                Tutup
              </ActionButton>
              <ActionButton
                icon={Save}
                fullWidth
                variant="primary"
                onClick={requestSubmit}
                loading={modal.saving}
                disabled={!isCompanyCapitalFormComplete(modal.form)}
              >
                Simpan Modal
              </ActionButton>
            </div>
          )}
        >
          <CompanyCapitalForm
            form={modal.form}
            parties={modal.parties}
            cashAccounts={modal.cashAccounts}
            onChange={modal.updateField}
          />
      </Drawer>

      <Drawer
        open={Boolean(correcting)}
        onClose={() => !actionBusy && setCorrecting(null)}
        title="Koreksi Data Transaksi"
        description="Koreksi hanya mengubah pemilik/investor dan keterangan. Nilai, tanggal, akun, serta saldo kas tetap."
        size="md"
        contentClassName="px-4 pb-6 pt-4 sm:px-5"
        footer={<div className="grid w-full grid-cols-2 gap-3">
          <ActionButton icon={RotateCcw} fullWidth variant="outline" disabled={actionBusy} onClick={() => setCorrecting(null)}>Batal</ActionButton>
          <ActionButton icon={Save} fullWidth variant="primary" loading={actionBusy} onClick={() => void saveCorrection()}>Simpan Koreksi</ActionButton>
        </div>}
      >
        <div className="space-y-4">
          <SearchableSelect label="Pemilik / Investor" required value={correctionPartyId} options={modal.parties} onChange={(value) => setCorrectionPartyId(String(value))} />
          <TextAreaInput label="Keterangan" value={correctionDescription} onChange={(value) => setCorrectionDescription(String(value))} />
        </div>
      </Drawer>

      <BaseModal
        open={Boolean(cancelTarget)}
        onClose={() => !actionBusy && setCancelTarget(null)}
        title="Batalkan Transaksi Modal"
        subtitle={cancelTarget ? `${cancelTarget.partyName || 'Pemilik / Investor'} · ${formatRupiah(cancelTarget.amountIn)}` : undefined}
        icon={<CircleAlert size={19} />}
        role="alertdialog"
        size="sm"
        closeOnEsc={!actionBusy}
        closeOnOverlay={!actionBusy}
        footer={<>
          <ActionButton variant="outline" disabled={actionBusy} onClick={() => setCancelTarget(null)}>Kembali</ActionButton>
          <ActionButton variant="danger" loading={actionBusy} disabled={!cancelReason.trim()} onClick={() => void cancelTransaction()}>Batalkan Transaksi</ActionButton>
        </>}
      >
        <div className="space-y-3">
          <p className="text-sm text-[var(--text-soft)]">Transaksi awal akan tetap tersimpan. Sistem mencatat transaksi balik dan mengurangi saldo akun kas sesuai nominalnya.</p>
          <TextAreaInput label="Alasan pembatalan" required value={cancelReason} onChange={(value) => setCancelReason(String(value))} />
        </div>
      </BaseModal>

      <BaseModal
        open={confirmSubmit}
        onClose={() => !modal.saving && setConfirmSubmit(false)}
        title="Konfirmasi Transaksi Modal"
        subtitle={formatRupiah(modal.form.nominal)}
        icon={<ReceiptText size={19} />}
        role="alertdialog"
        size="sm"
        closeOnEsc={!modal.saving}
        closeOnOverlay={!modal.saving}
        footer={
          <>
            <ActionButton variant="outline" disabled={modal.saving} onClick={() => setConfirmSubmit(false)}>Periksa Lagi</ActionButton>
            <ActionButton variant="primary" loading={modal.saving} onClick={() => void submit()}>Simpan Transaksi</ActionButton>
          </>
        }
      >
        <div className="space-y-2 text-sm text-[var(--text-soft)]">
          <p><span className="font-semibold text-[var(--fg)]">Jenis:</span> {sourceTypeLabel(modal.form.sourceType)}</p>
          <p><span className="font-semibold text-[var(--fg)]">Tanggal:</span> {modal.form.transactionDate || "-"}</p>
          <p><span className="font-semibold text-[var(--fg)]">Pemilik / investor:</span> {modal.parties.find((party) => party.value === modal.form.partyId)?.label || "-"}</p>
          <p><span className="font-semibold text-[var(--fg)]">Akun kas / bank:</span> {modal.cashAccounts.find((account) => account.value === modal.form.cashAccountId)?.label || "-"}</p>
          <p><span className="font-semibold text-[var(--fg)]">Nilai:</span> {formatRupiah(modal.form.nominal)}</p>
          {modal.form.description.trim() && <p><span className="font-semibold text-[var(--fg)]">Keterangan:</span> {modal.form.description.trim()}</p>}
          <p>Transaksi akan menambah saldo akun kas dan tercatat pada riwayat modal perusahaan.</p>
        </div>
      </BaseModal>

      <BaseModal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title="Detail Transaksi Modal"
        subtitle={detail?.transactionDate ? formatDate(detail.transactionDate) : undefined}
        size="sm"
        footer={<ActionButton variant="outline" onClick={() => setDetail(null)}>Tutup</ActionButton>}
      >
        {detail && (
          <div className="space-y-3 text-sm">
            <Detail label="Jenis" value={sourceTypeLabel(detail.sourceType)} />
            <Detail label="Status" value={detail.isReversed ? "Dibatalkan" : "Tercatat"} />
            <Detail label="Pemilik / investor" value={detail.partyName} />
            <Detail label="Akun kas / bank" value={[detail.cashAccountName, detail.bankName, detail.cashAccountNumber].filter(Boolean).join(" · ")} />
            <Detail label="Nominal" value={formatRupiah(Number(detail.amountIn || 0))} highlight />
            <Detail label="Keterangan" value={detail.description} />
            {detail.isReversed && <Detail label="Alasan pembatalan" value={detail.reversalDescription} />}
          </div>
        )}
      </BaseModal>

      <BaseModal
        open={Boolean(notice)}
        onClose={closeNotice}
        title={notice?.title}
        icon={notice?.tone === "success" ? <CheckCircle2 size={19} /> : <CircleAlert size={19} />}
        role="alertdialog"
        size="sm"
        footer={<ActionButton variant={notice?.tone === "success" ? "primary" : "outline"} onClick={closeNotice}>Mengerti</ActionButton>}
      >
        <p className={`rounded-xl border px-4 py-3 text-sm ${notice?.tone === "success" ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-700" : "border-rose-500/20 bg-rose-500/5 text-rose-700"}`}>
          {notice?.description}
        </p>
      </BaseModal>
    </div>
  );
}

function Detail({ label, value, highlight = false }: { label: string; value?: string | null; highlight?: boolean }) {
  return (
    <div className="border-b border-[var(--border-soft)] pb-2 last:border-0">
      <p className="text-xs text-[var(--text-soft)]">{label}</p>
      <p className={`mt-1 font-semibold ${highlight ? "text-[var(--primary)]" : "text-[var(--fg)]"}`}>{value || "-"}</p>
    </div>
  );
}

function sourceTypeLabel(value: EquityItem["sourceType"]) {
  const labels: Record<EquityItem["sourceType"], string> = {
    OPENING_CAPITAL: "Modal Awal",
    CAPITAL_ADDITION: "Tambahan Modal",
    OWNER_INVESTMENT: "Investasi Pemilik",
    MEMBER_EQUITY: "Ekuitas Anggota",
    IURAN_POKOK: "Simpanan Pokok",
    IURAN_WAJIB: "Simpanan Wajib",
    IURAN_SUKARELA: "Simpanan Sukarela",
    SHU_DITAHAN: "SHU Ditahan",
    HIBAH: "Hibah",
    MODAL_PENYERTAAN: "Modal Penyertaan",
  };
  return labels[value] ?? "Transaksi Modal";
}

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}
