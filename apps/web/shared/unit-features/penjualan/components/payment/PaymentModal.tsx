"use client";

//====================================================================
// apps\web\shared\unit-features\penjualan\components\payment\PaymentModal.tsx
//====================================================================

import {
  useEffect,
  useState,
} from "react";

import {
  CreditCard,
  ShieldCheck,
} from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";

import {
  useTheme,
} from "@/components/ui/theme";

import PaymentHeader from "./PaymentHeader";
import PaymentMethodSelector from "./PaymentMethodSelector";
import CashPayment from "./CashPayment";
import QrisPayment from "./QrisPayment";
import TransferPayment from "./TransferPayment";
import PaymentSuccess from "./PaymentSuccess";

import type {
  Payment,
  PaymentMode,
  PaymentQr,
  PaymentStatus,
} from "../../types/payment";

import PaymentService, {
  CashAccountData,
  PosPaymentOption,
} from "../../services/payment.service";

import type {
  PenjualanMode,
} from "../../pages/PenjualanPage";

/* =====================================================
   PROPS
===================================================== */

interface PaymentModalProps {
  open: boolean;

  onClose: () => void;

  onPaymentFinish: () => void;

  total: number;
  dpInitial?: number;
  creditLimit?: number;

  /* ===================================================
     PAYMENT CONTEXT
     TENANT / UNIT
  =================================================== */

  mode: PenjualanMode;

  entityId: string;

  qr?: PaymentQr | null;

  loadingQr?: boolean;

  onGenerateQr: (
    payMode: PaymentMode,
    amount: number,
  ) => Promise<PaymentQr>;

  onCheckPaymentStatus: () => Promise<
    PaymentStatus | null
  >;

  onSubmit: (
    payment: Payment,
  ) => Promise<{
    success: boolean;
    message?: string;
  }>;

  
  invoiceNumber?: string;

  onPrint?: () => void;

  onInvoice?: () => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function PaymentModal({
  open,
  onClose,
  onPaymentFinish,
  total,
  dpInitial = 0,
  creditLimit = 0,

  mode,
  entityId,

  qr,
  loadingQr = false,

  onGenerateQr,
  onCheckPaymentStatus,

  onSubmit,

  invoiceNumber,

  onPrint,
  onInvoice,
}: PaymentModalProps) {

  const {
    palette,
  } = useTheme();


  /* ===================================================
     STATE
  =================================================== */

  const [
    method,
    setMethod,
  ] = useState<PosPaymentOption | null>(
    null,
  );

  const [
    qrisAccount,
    setQrisAccount,
  ] = useState<CashAccountData | null>(null);

  const [
    qrisAccounts,
    setQrisAccounts,
  ] = useState<CashAccountData[]>([]);

  const [
    success,
    setSuccess,
  ] = useState<Payment | null>(
    null,
  );

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );  
  const [
    loadingQrisAccounts,
    setLoadingQrisAccounts,
  ] = useState(false);

  /* ===================================================
     RESET WHEN MODAL OPENS
  =================================================== */

  useEffect(() => {

    if (!open) {
      return;
    }

    setMethod(null);
    setQrisAccount(null);
    setQrisAccounts([]);    
    setSuccess(null);
    setError(null);

  }, [
    open,
  ]);


  useEffect(() => {

    if (
      !open ||
      method?.value !== "QRIS"
    ) {
      return;
    }

    let cancelled = false;

    const loadQrisAccounts =
      async () => {

        try {

          setLoadingQrisAccounts(true);

          const accounts =
            await PaymentService.getCashAccounts(
              mode,
              entityId,
            );

          if (cancelled) {
            return;
          }

          const filtered =
            accounts.filter(
              (account) =>
                account.account_type === "BANK" &&
                account.payment_channels?.includes(
                  "QRIS",
                ),
            );

          setQrisAccounts(filtered);

          setQrisAccount(null);

        } finally {

          if (!cancelled) {
            setLoadingQrisAccounts(false);
          }

        }
      };

    loadQrisAccounts();

    return () => {
      cancelled = true;
    };

  }, [
    open,
    method?.value,
    mode,
    entityId,
  ]);  
  /* ===================================================
     FINISH
  =================================================== */
  const handleFinish = () => {
    setMethod(null);
    setSuccess(null);
    onPaymentFinish();
  };


  /* ===================================================
     PAYMENT SUBMIT
  =================================================== */

  const handleSubmit = async (
    payment: Payment,
  ) => {
    setError(null);

    const result = await onSubmit(
      payment,
    );

    if (!result.success) {
      setError(
        result.message ??
          "Pembayaran gagal.",
      );
      return;
    }

    setSuccess(payment);
  };


  /* ===================================================
     BACK TO METHODS
  =================================================== */

  const handleBack = () => {

    setMethod(
      null,
    );

  };


  /* ===================================================
     RENDER
  =================================================== */

  return (

    <BaseModal
      open={open}
      onClose={handleFinish}
      size="md"
      scroll="modal"
      closeOnOverlay={!success}
      closeOnEsc={!success}
      className="
        rounded-[30px]
        shadow-[0_35px_120px_rgba(0,0,0,0.24)]
        dark:shadow-[0_35px_120px_rgba(0,0,0,0.60)]
      "
      bodyClassName="
        px-4
        py-4
        sm:px-6
        sm:py-5
      "
    >

      {/* =================================================
          SUCCESS
      ===================================================== */}

      {success ? (

        <PaymentSuccess
          total={success.total}
          paid={success.paid}
          change={Math.max(
            0,
            success.paid - success.total,
          )}
          method={success.method}
          invoiceNumber={invoiceNumber}
          onPrint={onPrint}
          onInvoice={onInvoice}
          onFinish={handleFinish}
        />

      ) : error ? (

        /* =================================================
          ERROR
        ================================================= */

        <div className="flex flex-col items-center p-6 text-center">

          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10 text-red-500">
            <CreditCard size={32} />
          </div>

          <h2 className="text-xl font-black text-[var(--fg)]">
            Pembayaran Gagal
          </h2>

          <p className="mt-2 text-sm text-[var(--text-soft)]">
            {error}
          </p>

          <button
            type="button"
            className="
              mt-6
              h-11
              w-full
              rounded-xl
              bg-[var(--primary)]
              text-sm
              font-bold
              text-white
            "
            onClick={() => {
              setError(null);
              setMethod(null);
            }}
          >
            OK
          </button>

        </div>

      ) : (

        /* =================================================
          PAYMENT FORM
        ================================================= */

        <>
          {/* PREMIUM TOP STATUS */}

          <div
            className="
              mb-4
              flex
              items-center
              justify-between
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-2.5
            "
          >
            <div className="flex items-center gap-2.5">

              <span
                className="
                  flex
                  h-7
                  w-7
                  items-center
                  justify-center
                  rounded-lg
                  bg-[var(--brand-primary-soft)]
                "
                style={{
                  color: palette.primary,
                }}
              >
                <CreditCard size={14} />
              </span>

              <div>

                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.15em]
                    text-[var(--text-soft)]
                  "
                >
                  Payment
                </p>

                <p
                  className="
                    text-[10px]
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Proses pembayaran transaksi
                </p>

              </div>

            </div>

            <div
              className="
                flex
                items-center
                gap-1.5
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                px-2.5
                py-1.5
              "
            >

              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  background: palette.success,
                  boxShadow:
                    `0 0 0 3px ${palette.success}12`,
                }}
              />

              <span
                className="
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-wider
                  text-[var(--text-soft)]
                "
              >
                Secure
              </span>

            </div>
          </div>

          {/* PAYMENT HEADER */}

          <PaymentHeader
            total={total}
            onClose={handleFinish}
          />

          {/* METHOD SELECTOR */}

          {!method && (
            <PaymentMethodSelector
              value={method}
              onChange={setMethod}
              mode={mode}
              entityId={entityId}
            />
          )}

          {/* CASH */}

          {method?.value === "KAS" && (
            <CashPayment
              total={total}
              dpInitial={dpInitial}
              creditLimit={creditLimit}
              onBack={handleBack}
              onSubmit={handleSubmit}
            />
          )}

          {/* QRIS */}

          {method?.value === "QRIS" && (
            <>
              {!qrisAccount ? (

                <div className="space-y-3">

                  <div>
                    <p className="text-sm font-bold text-[var(--fg)]">
                      Pilih Rekening QRIS
                    </p>

                    <p className="mt-1 text-[11px] text-[var(--text-soft)]">
                      Pilih rekening bank yang digunakan untuk QRIS.
                    </p>
                  </div>

                  {loadingQrisAccounts ? (

                    <div className="py-6 text-center text-xs text-[var(--text-soft)]">
                      Memuat rekening QRIS...
                    </div>

                  ) : qrisAccounts.length === 0 ? (

                    <div className="rounded-xl border border-[var(--border-soft)] p-4 text-center text-xs text-[var(--text-soft)]">
                      Belum ada rekening BANK dengan channel QRIS.
                    </div>

                  ) : (

                    qrisAccounts.map((account) => {
                      const API_BASE =
                        process.env.NEXT_PUBLIC_API_URL?.replace(
                          "/api",
                          "",
                        ) ?? "http://localhost:4000";

                      const accountLogo =
                        account.bank_logo
                          ? account.bank_logo.startsWith("http")
                            ? account.bank_logo
                            : `${API_BASE}${account.bank_logo}`
                          : null;

                      return (
                        <button
                          key={account.id}
                          type="button"
                          onClick={() =>
                            setQrisAccount(account)
                          }
                          className="
                            w-full
                            rounded-2xl
                            border
                            border-[var(--border-soft)]
                            bg-[var(--card)]
                            p-4
                            text-left
                            transition
                            hover:border-[var(--primary)]
                            hover:bg-[var(--brand-primary-soft)]
                          "
                        >
                          <div className="flex items-center gap-3">

                            {accountLogo ? (
                              <div className="
                                flex
                                h-12
                                w-12
                                shrink-0
                                items-center
                                justify-center
                                overflow-hidden
                                rounded-xl
                                border
                                border-[var(--border-soft)]
                                bg-[var(--card)]
                              ">
                                <img
                                  src={accountLogo}
                                  alt={
                                    account.bank_name ||
                                    account.account_name
                                  }
                                  className="
                                    h-full
                                    w-full
                                    object-contain
                                    p-1.5
                                  "
                                />
                              </div>
                            ) : (
                              <div className="
                                flex
                                h-12
                                w-12
                                shrink-0
                                items-center
                                justify-center
                                rounded-xl
                                border
                                border-[var(--primary)]/15
                                bg-[var(--brand-primary-soft)]
                                text-sm
                                font-bold
                                uppercase
                                text-[var(--primary)]
                              ">
                                {(
                                  account.bank_name ||
                                  account.account_name ||
                                  "A"
                                )[0]}
                              </div>
                            )}

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="
                                      truncate
                                      text-sm
                                      font-bold
                                      text-[var(--fg)]
                                    "
                                  >
                                    {account.bank_name ||
                                      account.account_name}
                                  </span>

                                  <span
                                    className="
                                      shrink-0
                                      rounded-full
                                      px-2
                                      py-0.5
                                      text-[8px]
                                      font-bold
                                      uppercase
                                      tracking-wider
                                      text-[var(--primary)]
                                      bg-[var(--brand-primary-soft)]
                                    "
                                  >
                                    QRIS
                                  </span>
                                </div>
                              </div>

                              <div className="shrink-0">
                                <p
                                  className="
                                    font-mono
                                    text-xs
                                    font-semibold
                                    text-[var(--fg)]
                                  "
                                >
                                  {account.account_number || "-"}
                                </p>
                              </div>

                              <div className="min-w-0 flex-1">
                                <p
                                  className="
                                    truncate
                                    text-[10px]
                                    text-[var(--text-soft)]
                                  "
                                >
                                  {account.account_holder_name ||
                                    account.account_name}
                                </p>
                              </div>

                          </div>
                        </button>
                      );
                    })

                  )}

                  <button
                    type="button"
                    onClick={handleBack}
                    className="
                      mt-2
                      w-full
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      py-3
                      text-xs
                      font-bold
                      text-[var(--fg)]
                    "
                  >
                    Kembali
                  </button>

                </div>

              ) : (

                <QrisPayment
                  total={total}
                  dpInitial={dpInitial}
                  creditLimit={creditLimit}
                  cashAccountId={qrisAccount.id}
                  cashAccount={qrisAccount}
                  qr={qr}
                  loading={loadingQr}
                  onBack={() =>
                    setQrisAccount(null)
                  }
                  onGenerateQr={onGenerateQr}
                  onCheckStatus={onCheckPaymentStatus}
                  onSubmit={handleSubmit}
                />
              )}
            </>
          )}

          {/* TRANSFER */}

          {method?.value === "BANK" && (
            <TransferPayment
              total={total}
              dpInitial={dpInitial}
              creditLimit={creditLimit}
              onBack={handleBack}
              onSubmit={handleSubmit}
            />
          )}


          {/* SECURITY FOOTER */}

          <div
            className="
              mt-5
              flex
              items-center
              justify-center
              gap-2
              border-t
              border-[var(--border-soft)]
              pt-4
            "
          >
            <ShieldCheck
              size={13}
              style={{
                color: palette.success,
              }}
            />

            <span
              className="
                text-[9px]
                font-medium
                text-[var(--text-soft)]
              "
            >
              Pastikan nominal pembayaran sudah benar
            </span>
          </div>

        </>

      )}

    </BaseModal>

  );
}
