//=====================================================
// apps\web\shared\base-features\cash-accounts\components\CashAccountsRow.tsx
//=====================================================

"use client";

import {
  Pencil,
  Power,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";

import type {
  CashAccount,
  CashAccountMode,
} from "../types/cash-account.types";

/* =====================================================
   PROPS
===================================================== */

interface CashAccountsRowProps {
  item: CashAccount;
  index: number;
  mode: CashAccountMode;
  onEdit: (item: CashAccount) => void;
  onDelete: (item: CashAccount) => void;
  onToggle: (item: CashAccount) => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function CashAccountsRow({
  item,
  index: _index,
  mode: _mode,
  onEdit,
  onDelete,
  onToggle,
}: CashAccountsRowProps) {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);

  const API_BASE =
    process.env.NEXT_PUBLIC_API_URL?.replace(
      "/api",
      "",
    ) ??
    "http://localhost:4000";

  const accountLogo =
    item.bankLogo
      ? item.bankLogo.startsWith("http")
        ? item.bankLogo
        : `${API_BASE}${item.bankLogo}`
      : null;

  const logoInitials = (
    item.bankName?.trim() ||
    item.provider?.trim() ||
    item.accountName?.trim() ||
    "A"
  )
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
  const showAccountLogo = Boolean(
    accountLogo && failedLogoUrl !== accountLogo,
  );

  const isKas =
    item.accountType === "KAS";

  const isBank =
    item.accountType === "BANK";

  const isEWallet =
    item.accountType === "E-WALLET";

  const accountNumber = String(
    item.accountNumber ??
      (item as CashAccount & {
        account_number?: string | null;
        bank_account_number?: string | null;
        bank_account?: string | null;
      }).account_number ??
      (item as any).bank_account_number ??
      (item as any).bank_account ??
      "",
  ).trim();

  const paymentChannels =
    item.paymentChannels ?? [];

  return (
    <div
      className="
        group
        border-b
        border-[var(--border-soft)]
        px-5
        py-3
        transition-colors
        duration-200
        last:border-b-0
        hover:bg-[var(--brand-primary-soft)]/30
      "
    >
      <div
        className="
          flex
          min-w-0
          items-center
          gap-5
        "
      >

        {/* =================================================
            ACTION
        ================================================= */}

        <div className="shrink-0">
          <RowActionMenu
            actions={[
              {
                label: "Edit",
                icon: <Pencil size={16} />,
                onClick: () =>
                  onEdit(item),
              },

              {
                label:
                  item.isActive
                    ? "Nonaktifkan"
                    : "Aktifkan",
                icon: <Power size={16} />,
                onClick: () =>
                  onToggle(item),
              },

              {
                label: "Hapus",
                danger: true,
                icon: <Trash2 size={16} />,
                onClick: () =>
                  onDelete(item),
              },
            ]}
          />
        </div>


        {/* =================================================
            STATUS
        ================================================= */}

        <div
          className="
            flex
            w-20
            shrink-0
            justify-center
          "
          title={
            item.isActive
              ? "Akun aktif"
              : "Akun nonaktif"
          }
        >
          <StatusPill
            status={item.isActive}
            size="xs"
            variant="soft"
          />
        </div>


        {/* =================================================
            ACCOUNT
        ================================================= */}

        <div
          className="
            flex
            min-w-0
            flex-[1.8]
            items-center
            gap-3
          "
        >

          {/* LOGO */}

          {showAccountLogo ? (
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                overflow-hidden
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                shadow-sm
                transition-all
                duration-200
                group-hover:border-[var(--primary)]/30
                group-hover:shadow-md
              "
            >
              <img
                src={accountLogo ?? undefined}
                alt={
                  item.bankName ||
                  item.provider ||
                  item.accountName
                }
                className="
                  h-full
                  w-full
                  object-contain
                  p-1.5
                "
                onError={() => setFailedLogoUrl(accountLogo)}
              />
            </div>
          ) : (
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--primary)]/15
                bg-[var(--brand-primary-soft)]
                text-xs
                font-bold
                uppercase
                text-[var(--primary)]
              "
            >
              {logoInitials}
            </div>
          )}


          {/* ACCOUNT INFO */}

          <div className="min-w-0">

            <div
              className="
                truncate
                text-sm
                font-semibold
                text-[var(--fg)]
                transition-colors
                group-hover:text-[var(--primary)]
              "
              title={item.accountName}
            >
              {item.accountName}
            </div>

            <div
              className="
                mt-1
                flex
                min-w-0
                flex-wrap
                items-center
                gap-x-2
                gap-y-1
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              <span>
                Kode:{" "}
                <span
                  className="
                    font-mono
                    font-medium
                    text-[var(--text-muted)]
                  "
                >
                  {item.accountCode || "-"}
                </span>
              </span>

              {isBank &&
                item.bankName && (
                  <>
                    <span>•</span>

                    <span
                      className="
                        font-medium
                        text-[var(--text-muted)]
                      "
                    >
                      {item.bankName}
                    </span>
                  </>
                )}

              {isEWallet &&
                item.provider && (
                  <>
                    <span>•</span>

                    <span
                      className="
                        font-medium
                        text-[var(--text-muted)]
                      "
                    >
                      {item.provider}
                    </span>
                  </>
                )}
            </div>
          </div>
        </div>


        {/* =================================================
            DETAIL
        ================================================= */}

        <div
          className="
            min-w-0
            flex-[2]
          "
        >

          {/* ---------------------------------------------
              BANK
          --------------------------------------------- */}

          {isBank && (
            <div
              className="
                flex
                min-w-0
                items-center
                gap-2
              "
            >

              {/* ACCOUNT NUMBER */}

              <div
                className="
                  min-w-0
                  shrink-0
                  truncate
                  text-sm
                  font-medium
                  text-[var(--fg)]
                "
                title={
                  accountNumber ||
                  undefined
                }
              >
                {accountNumber || "-"}
              </div>

              {/* SEPARATOR */}

              <span
                className="
                  shrink-0
                  text-[var(--text-soft)]
                "
              >
                •
              </span>

              {/* ACCOUNT HOLDER */}

              <div
                className="
                  min-w-0
                  truncate
                  text-[11px]
                  text-[var(--text-soft)]
                "
                title={
                  item.accountHolderName ||
                  undefined
                }
              >
                {item.accountHolderName
                  ? `Pemilik: ${item.accountHolderName}`
                  : "Pemilik: -"}
              </div>

              {/* PAYMENT CHANNELS */}

              {paymentChannels.length > 0 && (
                <div
                  className="
                    ml-1
                    flex
                    shrink-0
                    items-center
                    gap-1
                  "
                >
                  {paymentChannels.map(
                    (channel) => (
                      <span
                        key={channel}
                        className="
                          inline-flex
                          items-center
                          rounded-md
                          border
                          border-[var(--primary)]/15
                          bg-[var(--brand-primary-soft)]
                          px-1.5
                          py-0.5
                          text-[10px]
                          font-semibold
                          leading-none
                          text-[var(--primary)]
                        "
                      >
                        {channel}
                      </span>
                    ),
                  )}
                </div>
              )}
            </div>
          )}


          {/* ---------------------------------------------
              E-WALLET
          --------------------------------------------- */}

          {isEWallet && (
            <div
              className="
                flex
                min-w-0
                items-center
                gap-2
              "
            >
              <div
                className="
                  min-w-0
                  truncate
                  text-sm
                  font-medium
                  text-[var(--fg)]
                "
                title={
                  accountNumber ||
                  undefined
                }
              >
                {accountNumber || "-"}
              </div>

              <span
                className="
                  shrink-0
                  text-[var(--text-soft)]
                "
              >
                •
              </span>

              <div
                className="
                  min-w-0
                  truncate
                  text-[11px]
                  text-[var(--text-soft)]
                "
              >
                {item.provider
                  ? `Provider: ${item.provider}`
                  : "Provider: -"}
              </div>
            </div>
          )}


          {/* ---------------------------------------------
              KAS
          --------------------------------------------- */}

          {isKas && (
            <div
              className="
                text-sm
                text-[var(--text-muted)]
              "
            >
              Kas internal
            </div>
          )}

        </div>


        {/* =================================================
            JENIS
        ================================================= */}

        <div
          className="
            flex
            w-32
            shrink-0
            justify-center
          "
        >
          <StatusPill
            label={item.accountType}
            color="blue"
            variant="soft"
            size="sm"
          />
        </div>


        {/* =================================================
            KETERANGAN
        ================================================= */}

        <div
          className="
            min-w-0
            flex-[1.5]
            truncate
            text-sm
            text-[var(--text-soft)]
          "
          title={
            item.description ||
            undefined
          }
        >
          {item.description || "-"}
        </div>

      </div>
    </div>
  );
}
