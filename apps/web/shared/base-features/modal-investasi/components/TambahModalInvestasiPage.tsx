//======================================================
// apps\web\shared\base-features\modal-investasi\components\TambahModalInvestasiPage.tsx
//======================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Landmark,
  ReceiptText,
} from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import PageHeader
  from "@/components/ui/common/PageHeader";

import ActionButton
  from "@/components/ui/buttons/ActionButton";

import ModalInvestasiForm
  from "./ModalInvestasiForm";

import useModalInvestasi
  from "../hooks/useModalInvestasi";

/* =====================================================
   COMPONENT
===================================================== */

export default function TambahModalInvestasiPage() {
  const router =
    useRouter();

  const modal =
    useModalInvestasi();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  /* ===================================================
     SUBMIT
  =================================================== */

  const handleSubmit = () => {
    const { form } = modal;
    if (!form.transactionDate || !form.cashAccountId || (form.sourceType !== "OPENING_CAPITAL" && !form.partyId) || Number(form.nominal) <= 0) {
      setResult({ success: false, message: "Lengkapi tanggal, akun kas, pihak terkait bila diperlukan, dan nominal transaksi." });
      return;
    }
    setConfirmOpen(true);
  };

  const confirmSubmit = async () => {
    try {
      await modal.submit();
      setConfirmOpen(false);
      setResult({ success: true, message: "Transaksi modal atau investasi berhasil dicatat." });
    } catch (error: any) {
      setConfirmOpen(false);
      setResult({ success: false, message: error?.response?.data?.message || error?.message || "Gagal menyimpan transaksi modal." });
    }
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        w-full
        space-y-6
        px-4
        pb-24
      "
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <PageHeader
        title={
          modal.isKoperasi
            ? "Tambah Modal Koperasi"
            : "Tambah Modal / Investasi"
        }
        subtitle={
          modal.isKoperasi
            ? "Catat transaksi modal atau ekuitas anggota koperasi."
            : "Catat transaksi modal atau investasi perusahaan."
        }
        icon={
          <Landmark size={24} />
        }
        className="mt-8"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() =>
              router.back()
            }
          >
            Kembali
          </ActionButton>
        }
      />

      {/* =================================================
          FORM
      ================================================= */}

      <div
        className="
          relative
          overflow-hidden
          rounded-3xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          text-[var(--fg)]
          shadow-sm
        "
      >

        {/* =================================================
            ACCENT
        ================================================= */}

        <div
          className="
            absolute
            left-0
            right-0
            top-0
            h-1
          "
          style={{
            background:
              "linear-gradient(90deg, var(--primary), var(--secondary), var(--accent))",
          }}
        />

        <div
          className="
            p-5
            sm:p-6
            lg:p-7
          "
        >

          <ModalInvestasiForm
            form={
              modal.form
            }
            loading={
              modal.saving
            }
            parties={
              modal.parties
            }
            cashAccounts={
              modal.cashAccounts
            }
            onChange={
              modal.updateField
            }
            onSubmit={
              handleSubmit
            }
            onCancel={() =>
              router.back()
            }
          />

        </div>

      </div>

      <BaseModal
        open={confirmOpen}
        onClose={() => !modal.saving && setConfirmOpen(false)}
        title="Konfirmasi Transaksi Modal"
        subtitle={`Rp ${Number(modal.form.nominal || 0).toLocaleString("id-ID")}`}
        icon={<ReceiptText size={19} />}
        role="alertdialog"
        size="sm"
        closeOnEsc={!modal.saving}
        closeOnOverlay={!modal.saving}
        footer={
          <>
            <ActionButton variant="outline" disabled={modal.saving} onClick={() => setConfirmOpen(false)}>Periksa Lagi</ActionButton>
            <ActionButton variant="primary" loading={modal.saving} onClick={() => void confirmSubmit()}>Simpan Transaksi</ActionButton>
          </>
        }
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">Transaksi akan dicatat sebagai modal/investasi dan menambah saldo akun kas yang dipilih.</p>
      </BaseModal>

      <BaseModal
        open={Boolean(result)}
        onClose={() => result?.success ? router.replace("/dashboard/keuangan/modal-investasi") : setResult(null)}
        title={result?.success ? "Transaksi Tersimpan" : "Transaksi Belum Tersimpan"}
        icon={result?.success ? <CheckCircle2 size={19} /> : <CircleAlert size={19} />}
        role="alertdialog"
        size="sm"
        footer={
          <ActionButton
            variant={result?.success ? "primary" : "outline"}
            onClick={() => result?.success ? router.replace("/dashboard/keuangan/modal-investasi") : setResult(null)}
          >
            {result?.success ? "Kembali ke Modal & Investasi" : "Periksa Kembali"}
          </ActionButton>
        }
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{result?.message}</p>
      </BaseModal>
    </div>
  );
}
