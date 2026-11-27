//=========================================================
// apps\web\shared\unit-features\pesanan\components\OrderFooter.tsx
//=========================================================

"use client";

import {
  FileText,
  Printer,
  Save,
  Send,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import { useTheme } from "@/components/ui/theme";

//=========================================================
// TYPES
//=========================================================

export type OrderMode =
  | "TENANT"
  | "UNIT";

export type OrderFooterProps = {
  mode: OrderMode;

  entityId: string;

  onPrint: () => void;

  onInvoice: () => void;

  onSaveDraft: () => void;

  onSendToKasir: () => void;

  loading?: boolean;

  disabled?: boolean;
};

//=========================================================
// COMPONENT
//=========================================================

export default function OrderFooter({
  mode,
  entityId,
  onPrint,
  onInvoice,
  onSaveDraft,
  onSendToKasir,
  loading = false,
  disabled = false,
}: OrderFooterProps) {
  //=======================================================
  // THEME
  //=======================================================

  const { palette } = useTheme();

  //=======================================================
  // CONTEXT VALIDATION
  //=======================================================

  const hasContext =
    Boolean(
      mode &&
        entityId,
    );

  const isDisabled =
    disabled ||
    loading ||
    !hasContext;

  //=======================================================
  // COMPONENT
  //=======================================================

  return (
    <div
      className="
        sticky
        bottom-3
        z-40
        w-full
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]/90
        shadow-[0_-12px_40px_rgba(0,0,0,0.10)]
        backdrop-blur-2xl
      "
      data-order-mode={mode}
      data-entity-id={entityId}
    >
      {/* =================================================
          AMBIENT COLOR
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -left-24
          bottom-0
          h-32
          w-72
          rounded-full
          opacity-[0.07]
          blur-3xl
        "
        style={{
          background:
            palette.primary,
        }}
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -right-24
          bottom-0
          h-32
          w-72
          rounded-full
          opacity-[0.06]
          blur-3xl
        "
        style={{
          background:
            palette.accent,
        }}
      />

      {/* =================================================
          TOP ACCENT
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          left-8
          right-8
          top-0
          h-px
          opacity-70
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${palette.primary},
              ${palette.accent},
              transparent
            )
          `,
        }}
      />

      {/* =================================================
          INNER
      ================================================= */}

      <div
        className="
          relative
          mx-auto
          flex
          min-h-[72px]
          max-w-7xl
          items-center
          justify-between
          gap-4
          px-4
          py-3
          sm:px-6
        "
      >
        {/* =================================================
            LEFT — BRAND / CONTEXT
        ================================================= */}

        <div
          className="
            hidden
            min-w-0
            items-center
            gap-2
            lg:flex
          "
        >
          {/* BRAND MARK */}

          <div
            className="
              relative
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              overflow-hidden
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--brand-primary-soft)]
            "
          >
            <span
              aria-hidden="true"
              className="
                absolute
                inset-0
                opacity-70
              "
              style={{
                background: `
                  linear-gradient(
                    135deg,
                    ${palette.primary}18,
                    transparent 60%
                  )
                `,
              }}
            />

            <span
              className="
                relative
                z-10
                text-[10px]
                font-black
              "
              style={{
                color:
                  palette.primary,
              }}
            >
              K
            </span>
          </div>

          {/* CONTEXT */}

          <div
            className="
              flex
              min-w-0
              items-center
              gap-2
              text-[9px]
              font-semibold
              text-[var(--text-soft)]
            "
          >
            <span className="font-black text-[var(--fg)]">
              KADIN Indonesia
            </span>

            <span
              className="
                h-1
                w-1
                rounded-full
                bg-[var(--border-soft)]
              "
            />

            <span>
              Papua Barat Daya
            </span>

            <span
              className="
                h-1
                w-1
                rounded-full
                bg-[var(--border-soft)]
              "
            />

            <span
              className="
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-2
                py-0.5
                font-black
                uppercase
                tracking-[0.1em]
              "
            >
              {mode}
            </span>
          </div>
        </div>

        {/* =================================================
            MOBILE CONTEXT
        ================================================= */}

        <div
          className="
            flex
            min-w-0
            items-center
            gap-2
            lg:hidden
          "
        >
          <div
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--brand-primary-soft)]
            "
          >
            <span
              className="
                text-[10px]
                font-black
              "
              style={{
                color:
                  palette.primary,
              }}
            >
              K
            </span>
          </div>

          <div className="min-w-0">
            <p
              className="
                truncate
                text-[9px]
                font-black
                text-[var(--fg)]
              "
            >
              Order Workspace
            </p>

            <p
              className="
                text-[8px]
                font-semibold
                uppercase
                tracking-[0.1em]
                text-[var(--text-muted)]
              "
            >
              {mode}
            </p>
          </div>
        </div>

        {/* =================================================
            RIGHT — ACTIONS
        ================================================= */}

        <div
          className="
            ml-auto
            flex
            items-center
            gap-1.5
            sm:gap-2
          "
        >
          {/* =================================================
              PRINT
          ================================================= */}

          <ActionButton
            variant="ghost"
            className="
              !h-10
              !w-10
              !rounded-xl
              !p-0
              !text-[var(--text-soft)]
              transition-all
              hover:!bg-[var(--surface-soft)]
              hover:!text-[var(--primary)]
              hover:shadow-sm
              active:scale-95
            "
            onClick={
              onPrint
            }
            disabled={
              loading
            }
            title="Cetak"
          >
            <Printer
              size={17}
              strokeWidth={2}
            />
          </ActionButton>

          {/* =================================================
              INVOICE
          ================================================= */}

          <ActionButton
            variant="ghost"
            className="
              !h-10
              !w-10
              !rounded-xl
              !p-0
              !text-[var(--text-soft)]
              transition-all
              hover:!bg-[var(--surface-soft)]
              hover:!text-[var(--primary)]
              hover:shadow-sm
              active:scale-95
            "
            onClick={
              onInvoice
            }
            disabled={
              loading
            }
            title="Invoice"
          >
            <FileText
              size={17}
              strokeWidth={2}
            />
          </ActionButton>

          {/* DIVIDER */}

          <div
            aria-hidden="true"
            className="
              mx-1
              hidden
              h-7
              w-px
              bg-[var(--border-soft)]
              sm:block
            "
          />

          {/* =================================================
              SAVE DRAFT
          ================================================= */}

          <ActionButton
            variant="outline"
            className="
              !h-10
              !rounded-xl
              !border-[var(--border-soft)]
              !bg-[var(--surface-soft)]
              !px-3
              !text-[var(--fg)]
              shadow-sm
              transition-all
              hover:!border-[var(--primary)]
              hover:!bg-[var(--brand-primary-soft)]
              hover:shadow-md
              active:scale-[0.98]
              sm:!px-4
            "
            onClick={
              onSaveDraft
            }
            disabled={
              isDisabled
            }
            loading={
              loading
            }
          >
            <Save
              size={16}
              strokeWidth={2}
            />

            <span className="hidden sm:inline">
              Simpan Draft
            </span>
          </ActionButton>

          {/* =================================================
              PRIMARY CTA
          ================================================= */}

          <ActionButton
            className="
              !h-10
              !rounded-xl
              !border-0
              !px-4
              !text-sm
              !font-black
              !text-[var(--primary-foreground)]
              shadow-lg
              transition-all
              duration-300
              hover:brightness-110
              hover:shadow-xl
              active:scale-[0.98]
              disabled:cursor-not-allowed
              disabled:opacity-50
              disabled:shadow-none
              sm:!h-11
              sm:!px-5
            "
            style={{
              background: `
                linear-gradient(
                  135deg,
                  ${palette.primary},
                  ${palette.secondary}
                )
              `,
            }}
            onClick={
              onSendToKasir
            }
            disabled={
              isDisabled
            }
            loading={
              loading
            }
          >
            <span
              className="
                flex
                items-center
                gap-2
              "
            >
              <Send
                size={16}
                strokeWidth={2.2}
              />

              <span>
                <span className="hidden sm:inline">
                  Kirim ke Kasir
                </span>

                <span className="sm:hidden">
                  Kasir
                </span>
              </span>
            </span>
          </ActionButton>
        </div>
      </div>

      {/* =================================================
          BOTTOM EDGE
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          bottom-0
          left-8
          right-8
          h-px
          opacity-30
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${palette.primary},
              ${palette.accent},
              transparent
            )
          `,
        }}
      />
    </div>
  );
}

