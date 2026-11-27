"use client";

//====================================================================
// apps\web\shared\unit-features\penjualan\components\payment\TransferPayment.tsx
//====================================================================

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Building2,
  Check,
  ChevronRight,
  Clock3,
  Copy,
  Landmark,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import QuickAction from "@/components/ui/buttons/QuickAction";

import {
  useTheme,
} from "@/components/ui/theme";

import PaymentBackButton from "./PaymentBackButton";
import PaymentSummary from "./PaymentSummary";

import {
  formatRupiah,
} from "../../utils/currency";

import type {
  Payment,
  PaymentMode,
} from "../../types/payment";

import type {
  CashAccount,
} from "@/shared/base-features/cash-accounts/types/cash-account.types";

/* =====================================================
   PROPS
===================================================== */

interface TransferPaymentProps {
  total: number;

  dpInitial?: number;
  creditLimit?: number;
  onBack: () => void;

  onSubmit: (
    payment: Payment,
  ) => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function TransferPayment({
  total,
  dpInitial = 0,
  creditLimit = 0,
  onBack,
  onSubmit,
}: TransferPaymentProps) {

  const {
    palette,
  } = useTheme();

  const [
    payMode,
    setPayMode,
  ] = useState<PaymentMode>(
    "full",
  );

  const [
    dp,
    setDp,
  ] = useState(
    dpInitial,
  );

  const [
    banks,
    setBanks,
  ] = useState<CashAccount[]>(
    [],
  );

  const [
    bank,
    setBank,
  ] = useState<CashAccount | null>(
    null,
  );

  const [
    copied,
    setCopied,
  ] = useState(false);

  const [
    loadingBanks,
    setLoadingBanks,
  ] = useState(true);

  /* =====================================================
     LOAD BANK ACCOUNTS
     
     Backend otomatis menentukan:
     - TENANT → rekening BANK tenant
     - UNIT   → rekening BANK company yang terhubung
                dengan unit user
  ===================================================== */

  useEffect(() => {
    let mounted = true;

    const loadBanks = async () => {
      try {
        setLoadingBanks(true);

        const response = await fetch(
          "/api/company/accounting/cash-accounts/bank-accounts",
          {
            method: "GET",
            credentials: "include",
            headers: {
              Accept: "application/json",
            },
          },
        );

        if (!response.ok) {
          throw new Error(
            "Gagal mengambil rekening bank",
          );
        }

        const data = await response.json();

        const accounts: CashAccount[] = Array.isArray(data)
          ? data.map((item: any) => ({
              id: item.id,
              companyId: item.company_id ?? null,
              tenantId: item.tenant_id ?? null,
              accountName: item.account_name,
              accountCode: item.account_code,
              accountType: item.account_type,
              bankName: item.bank_name,
              accountNumber: item.account_number,
              accountHolderName:
                item.account_holder_name,
              description: item.description,
              bankLogo: item.bank_logo ?? null,
              isActive: item.is_active,
              unitUuids: item.unit_uuids ?? [],
            }))
          : [];

        if (!mounted) {
          return;
        }

        setBanks(accounts);
        setBank(accounts[0] ?? null);
      } catch (error) {
        console.error(
          "[TRANSFER BANK ACCOUNTS ERROR]",
          error,
        );

        if (!mounted) {
          return;
        }

        setBanks([]);
        setBank(null);
      } finally {
        if (mounted) {
          setLoadingBanks(false);
        }
      }
    };

    loadBanks();

    return () => {
      mounted = false;
    };
  }, []);


  /* =====================================================
     SYNC DP
  ===================================================== */

  useEffect(() => {

    setDp(
      dpInitial,
    );

  }, [
    dpInitial,
  ]);


  /* =====================================================
     PAYMENT CALCULATION
  ===================================================== */

  const payable =
    useMemo(() => {

      if (
        payMode === "full"
      ) {
        return total;
      }

      return Math.min(
        Math.max(dp, 0),
        total,
      );

    }, [
      payMode,
      dp,
      total,
    ]);

  const remaining =
    useMemo(() => {

      return Math.max(
        total - payable,
        0,
      );

    }, [
      total,
      payable,
    ]);


  /* =====================================================
     VALIDATION
  ===================================================== */

  const validDp =
    payMode === "full" ||
    (
      dp > 0 &&
      dp <= total
    );

  const canSubmit =
    payable > 0 &&
    validDp &&
    (
      payMode === "full" ||
      total - dp <= creditLimit
    ) &&
    bank !== null;


  /* =====================================================
     COPY ACCOUNT
  ===================================================== */

  const handleCopyAccount =
    async () => {

      if (
        !bank?.accountNumber
      ) {
        return;
      }

      try {

        await navigator.clipboard.writeText(
          bank.accountNumber,
        );

        setCopied(
          true,
        );

        window.setTimeout(
          () => {
            setCopied(
              false,
            );
          },
          1600,
        );

      } catch {

        setCopied(
          false,
        );

      }

    };


  /* =====================================================
     SUBMIT
  ===================================================== */
  const handleSubmit = () => {
    if (!canSubmit || !bank) {
      return;
    }

    onSubmit({
      method: "BANK",
      payMode,
      paid: payable,
      total,
      remaining,
      cash_account_id: bank.id,
    });
  };


  return (

    <div
      className="
        relative
        space-y-4
      "
    >

      {/* =================================================
          AMBIENT GLOW
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -right-20
          -top-20
          h-48
          w-48
          rounded-full
          opacity-[0.06]
          blur-3xl
        "
        style={{
          background:
            palette.primary,
        }}
      />


      {/* =================================================
          PAYMENT MODE
      ================================================= */}
    {creditLimit > 0 && (
      <div
        className="
          relative
          grid
          grid-cols-2
          gap-3
        "
      >

        {/* FULL */}

        <div
          className="
            relative
            overflow-hidden
            rounded-2xl
          "
        >

          <QuickAction
            label="Bayar Lunas"
            icon={Landmark}
            onClick={() =>
              setPayMode(
                "full",
              )
            }
            className={`
              w-full
              min-h-[72px]
              rounded-2xl
              border
              transition-all
              duration-200

              ${
                payMode === "full"
                  ? `
                    border-[var(--primary)]
                    bg-[var(--brand-primary-soft)]
                    text-[var(--primary)]
                    shadow-sm
                  `
                  : `
                    border-[var(--border-soft)]
                    bg-[var(--card)]
                    text-[var(--fg)]

                    hover:border-[var(--primary)]
                    hover:bg-[var(--brand-primary-soft)]
                  `
              }
            `}
          />

          {payMode === "full" && (
            <span
              className="
                pointer-events-none
                absolute
                right-2
                top-2
                flex
                h-5
                w-5
                items-center
                justify-center
                rounded-full
                text-white
              "
              style={{
                background:
                  palette.primary,
              }}
            >
              <Check
                size={11}
                strokeWidth={3}
              />
            </span>
          )}

        </div>


        {/* DP */}

        <div
          className="
            relative
            overflow-hidden
            rounded-2xl
          "
        >

          <QuickAction
            label="DP"
            icon={Clock3}
            onClick={() =>
              setPayMode(
                "dp",
              )
            }
            className={`
              w-full
              min-h-[72px]
              rounded-2xl
              border
              transition-all
              duration-200

              ${
                payMode === "dp"
                  ? `
                    border-[var(--primary)]
                    bg-[var(--brand-primary-soft)]
                    text-[var(--primary)]
                    shadow-sm
                  `
                  : `
                    border-[var(--border-soft)]
                    bg-[var(--card)]
                    text-[var(--fg)]

                    hover:border-[var(--primary)]
                    hover:bg-[var(--brand-primary-soft)]
                  `
              }
            `}
          />

          {payMode === "dp" && (
            <span
              className="
                pointer-events-none
                absolute
                right-2
                top-2
                flex
                h-5
                w-5
                items-center
                justify-center
                rounded-full
                text-white
              "
              style={{
                background:
                  palette.primary,
              }}
            >
              <Check
                size={11}
                strokeWidth={3}
              />
            </span>
          )}

        </div>

      </div>
    )}

      {/* =================================================
          DP INPUT
      ================================================= */}

      {payMode === "dp" && (

        <div
          className="
            relative
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-3
          "
        >

          <div
            className="
              mb-2
              flex
              items-center
              justify-between
            "
          >

            <div className="flex items-center gap-2">

              <div
                className="
                  flex
                  h-7
                  w-7
                  items-center
                  justify-center
                  rounded-lg
                "
                style={{
                  background:
                    `${palette.primary}12`,
                  color:
                    palette.primary,
                }}
              >
                <Building2
                  size={13}
                />
              </div>

              <span
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--fg)]
                "
              >
                Nominal DP
              </span>

            </div>

            <span
              className="
                text-[9px]
                text-[var(--text-soft)]
              "
            >
              Maks. {formatRupiah(total)}
            </span>

          </div>

          <input
            type="text"
            inputMode="numeric"
            placeholder="Masukkan nominal DP"
            value={
              dp
                ? dp.toLocaleString(
                    "id-ID",
                  )
                : ""
            }
            onChange={(
              e,
            ) => {

              const value =
                Number(
                  e.target.value.replace(
                    /\D/g,
                    "",
                  ),
                );

              setDp(
                Math.min(
                  value,
                  total,
                ),
              );

            }}
            aria-invalid={
              !validDp
            }
            className="
              h-14
              w-full
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              px-4
              text-right
              text-xl
              font-bold
              text-[var(--fg)]
              outline-none
              transition-all

              placeholder:text-[var(--text-soft)]

              focus:border-[var(--primary)]
              focus:ring-2
              focus:ring-[var(--primary)]/10

              aria-[invalid=true]:border-[var(--danger)]
            "
          />

          {!validDp && (
            <p
              className="
                mt-2
                text-[10px]
                font-medium
                text-[var(--danger)]
              "
            >
              Nominal DP harus lebih dari 0
              dan tidak boleh melebihi total tagihan.
            </p>
          )}

        </div>

      )}


      {/* =================================================
          BANK HEADER
      ================================================= */}

      <div
        className="
          relative
          flex
          items-center
          justify-between
        "
      >

        <div className="flex items-center gap-2.5">

          <div
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-xl
            "
            style={{
              background:
                `${palette.primary}12`,
              color:
                palette.primary,
            }}
          >
            <Landmark
              size={15}
            />
          </div>

          <div>

            <p
              className="
                text-[10px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--fg)]
              "
            >
              Rekening Tujuan
            </p>

            <p
              className="
                mt-0.5
                text-[9px]
                text-[var(--text-soft)]
              "
            >
              Pilih bank untuk transfer
            </p>

          </div>

        </div>

        <Sparkles
          size={14}
          style={{
            color:
              palette.accent,
          }}
        />

      </div>


      {/* =================================================
          BANK LIST
      ================================================= */}

      <div
        className="
          relative
          grid
          gap-2.5
        "
      >

        {loadingBanks ? (

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-6
              text-center
              text-xs
              text-[var(--text-soft)]
            "
          >
            Memuat rekening bank...
          </div>

        ) : banks.length === 0 ? (

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-6
              text-center
              text-xs
              text-[var(--text-soft)]
            "
          >
            Rekening bank aktif belum tersedia.
          </div>

        ) : (

          banks.map(
            (item) => {

              const active =
                bank?.id ===
                item.id;

              return (

                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setBank(
                      item,
                    )
                  }
                  className={`
                    group
                    relative
                    w-full
                    overflow-hidden
                    rounded-2xl
                    border
                    p-3.5
                    text-left
                    transition-all
                    duration-200

                    ${
                      active
                        ? `
                          border-[var(--primary)]
                          bg-[var(--brand-primary-soft)]
                          shadow-sm
                        `
                        : `
                          border-[var(--border-soft)]
                          bg-[var(--card)]

                          hover:border-[var(--primary)]
                          hover:bg-[var(--brand-primary-soft)]
                        `
                    }
                  `}
                >

                  {active && (
                    <div
                      className="
                        absolute
                        bottom-0
                        left-0
                        top-0
                        w-1
                      "
                      style={{
                        background:
                          palette.primary,
                      }}
                    />
                  )}

                  <div
                    className="
                      flex
                      items-center
                      gap-3
                    "
                  >

                  <div
                    className="
                      flex
                      h-11
                      w-11
                      shrink-0
                      items-center
                      justify-center
                      overflow-hidden
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                    "
                    style={
                      active
                        ? {
                            borderColor:
                              `${palette.primary}35`,
                          }
                        : undefined
                    }
                  >
                    {item.bankLogo ? (
                      <img
                        src={
                          item.bankLogo.startsWith("http")
                            ? item.bankLogo
                            : `${process.env.NEXT_PUBLIC_API_URL?.replace(
                                "/api",
                                "",
                              ) ?? "http://localhost:4000"}${item.bankLogo}`
                        }
                        alt={
                          item.bankName ||
                          item.accountName
                        }
                        className="
                          h-full
                          w-full
                          object-contain
                          p-1.5
                        "
                        onError={(event) => {
                          event.currentTarget.style.display =
                            "none";
                        }}
                      />
                    ) : (
                      <Building2
                        size={19}
                        style={{
                          color: active
                            ? palette.primary
                            : undefined,
                        }}
                      />
                    )}
                  </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-xs font-bold text-[var(--fg)]">
                          {item.bankName || item.accountName}
                        </span>

                        {active && (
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
                              text-white
                            "
                            style={{
                              background: palette.primary,
                            }}
                          >
                            Dipilih
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">
                      <p className="font-mono text-xs font-semibold text-[var(--fg)]">
                        {item.accountNumber || "-"}
                      </p>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10px] text-[var(--text-soft)]">
                        {item.accountHolderName || item.accountName}
                      </p>
                    </div>

                    <ChevronRight
                      size={16}
                      className="
                        shrink-0
                        transition-transform
                        group-hover:translate-x-0.5
                      "
                      style={{
                        color:
                          active
                            ? palette.primary
                            : undefined,
                      }}
                    />

                  </div>

                </button>

              );
            },
          )

        )}

      </div>


      {/* =================================================
          COPY ACCOUNT
      ================================================= */}

      <div
        className="
          flex
          items-center
          justify-between
          gap-3
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-3
          py-2.5
        "
      >

        <div className="min-w-0">

          <p
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
            "
          >
            Nomor Rekening
          </p>

          <p
            className="
              mt-0.5
              truncate
              font-mono
              text-xs
              font-bold
              text-[var(--fg)]
            "
          >
            {bank?.accountNumber ||
              "-"}
          </p>

        </div>

        <ActionButton
          type="button"
          variant="ghost"
          size="sm"
          disabled={
            !bank?.accountNumber
          }
          onClick={
            handleCopyAccount
          }
          className="
            shrink-0
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
          "
        >

          {copied ? (
            <Check
              size={14}
              style={{
                color:
                  palette.success,
              }}
            />
          ) : (
            <Copy
              size={14}
            />
          )}

          {copied
            ? "Tersalin"
            : "Salin"
          }

        </ActionButton>

      </div>


      {/* =================================================
          SUMMARY
      ================================================= */}

      <PaymentSummary
        total={total}
        paid={payable}
        remaining={remaining}
      />


      {/* =================================================
          SECURITY INFO
      ================================================= */}

      <div
        className="
          flex
          items-center
          gap-2.5
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-3
          py-2.5
        "
      >

        <ShieldCheck
          size={15}
          style={{
            color:
              palette.success,
          }}
        />

        <p
          className="
            text-[9px]
            leading-4
            text-[var(--text-soft)]
          "
        >
          Pastikan nominal dan rekening tujuan sudah sesuai sebelum transfer.
        </p>

      </div>


      {/* =================================================
          ACTIONS
      ================================================= */}

      <div
        className="
          flex
          items-center
          gap-3
        "
      >

        <PaymentBackButton
          onClick={
            onBack
          }
        />

        <ActionButton
          type="button"
          className="
            h-12
            flex-1
            rounded-2xl
            font-bold
          "
          disabled={
            !canSubmit
          }
          onClick={
            handleSubmit
          }
        >

          <Check
            size={16}
            strokeWidth={2.5}
          />

          Konfirmasi

        </ActionButton>

      </div>


      {/* =================================================
          FOOTER
      ================================================= */}

      <div
        className="
          flex
          items-center
          justify-center
          gap-1.5
          text-center
          text-[8px]
          font-medium
          uppercase
          tracking-[0.12em]
          text-[var(--text-soft)]
        "
      >

        <ShieldCheck
          size={10}
          style={{
            color:
              palette.accent,
          }}
        />

        Transfer Aman & Terverifikasi

      </div>

    </div>
  );
}