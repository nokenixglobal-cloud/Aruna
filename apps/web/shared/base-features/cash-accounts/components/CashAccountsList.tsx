//======================================================
// apps\web\shared\base-features\cash-accounts\components\CashAccountsList.tsx
//======================================================

"use client";

import {CreditCard, Plus} from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import EmptyState from "@/components/ui/common/EmptyState";
import CashAccountsRow from "./CashAccountsRow";
import type {CashAccount, CashAccountMode} from "../types/cash-account.types";

/* =====================================================
   PROPS
===================================================== */

interface CashAccountsListProps {
  items: CashAccount[];
  mode: CashAccountMode;
  ownerName: string;
  open: boolean;
  onToggleList: () => void;
  onCreate: () => void;
  onEdit: (item: CashAccount) => void;
  onDelete: (item: CashAccount) => void;
  onToggleItem: (item: CashAccount) => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function CashAccountsList({
  items,
  mode,
  ownerName,
  open,
  onToggleList,
  onCreate,
  onEdit,
  onDelete,
  onToggleItem,
}: CashAccountsListProps) {
  const total = items.length;
  const active = items.filter((item) => item.isActive !== false).length;
  return (
    <div className="space-y-3">
      <GlassCard
        className="
          overflow-hidden
          border-[var(--border-soft)]
          bg-[var(--card)]
          shadow-[0_10px_35px_rgba(0,0,0,0.04)]
        "
      >
        {/* =================================================
            HEADER
        ================================================= */}

        <button
          type="button"
          onClick={onToggleList}
          aria-expanded={open}
          className="
            flex
            w-full
            items-center
            gap-3
            px-4
            py-4
            text-left
            transition-colors
            duration-200
            hover:bg-[var(--surface-soft)]
            sm:px-5
          "
        >
          <span
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--surface-soft)]
              text-[var(--primary)]
            "
          >
            <IconAction
              variant={
                open
                  ? "chevron-down"
                  : "chevron-right"
              }
              style="ghost"
              size="sm"
              interactive={false}
            />
          </span>

          <span
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <CreditCard
              size={18}
              strokeWidth={1.8}
            />
          </span>

          <span
            className="
              shrink-0
              whitespace-nowrap
              text-base
              font-semibold
              text-[var(--fg)]
            "
          >
            Akun Kas & Rekening
          </span>

          <span
            className="
              shrink-0
              text-base
              text-[var(--text-soft)]
            "
          >
            |
          </span>

          <span
            className="
              min-w-0
              truncate
              text-base
              text-[var(--text-soft)]
            "
          >
            {ownerName}
          </span>

          <div
            className="
              ml-auto
              flex
              shrink-0
              items-center
              gap-4
              sm:gap-6
            "
          >
            <div
              className="
                flex
                items-center
                gap-1.5
                whitespace-nowrap
              "
            >
              <span
                className="
                  text-base
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {total}
              </span>

              <span
                className="
                  text-sm
                  text-[var(--text-soft)]
                "
              >
                Akun
              </span>
            </div>

            <div
              className="
                flex
                items-center
                gap-2
                whitespace-nowrap
              "
            >
              <span
                className="
                  text-base
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {active}
              </span>

              <span
                className="
                  h-2
                  w-2
                  rounded-full
                  bg-[var(--success)]
                "
                title="Aktif"
              />
            </div>
          </div>
        </button>

        {/* =================================================
            CONTENT
        ================================================= */}

        {open && (
          <div
            className="
              border-t
              border-[var(--border-soft)]
              px-4
              py-4
              sm:px-5
            "
          >
            {items.length === 0 ? (
              <GlassCard
                className="
                  overflow-hidden
                  border-[var(--border-soft)]
                  bg-[var(--card)]
                "
              >
                <EmptyState
                  variant="compact"
                  className="py-6"
                  icon={
                    <div
                      className="
                        relative
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-2xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]
                        shadow-sm
                      "
                    >
                      <span
                        className="
                          pointer-events-none
                          absolute
                          inset-0
                          rounded-2xl
                          bg-[var(--brand-primary-soft)]
                          opacity-30
                          blur-xl
                        "
                      />

                      <CreditCard
                        size={21}
                        strokeWidth={1.5}
                        className="
                          relative
                          z-10
                          text-[var(--primary)]
                        "
                      />
                    </div>
                  }
                  title="Belum ada akun kas"
                  description={`Belum ada akun kas, bank, atau e-wallet yang terdaftar untuk ${mode === "SYSTEM" ? "sistem" : mode === "TENANT" ? "tenant" : "perusahaan"} ini.`}
                />
              </GlassCard>
            ) : (
              <div className="space-y-0">
                {items.map(
                  (
                    item,
                    index,
                  ) => (
                    <CashAccountsRow
                      key={item.id}
                      index={index}
                      item={item}
                      mode={mode}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onToggle={onToggleItem}
                    />
                  ),
                )}
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* =================================================
          STICKY ACTION
      ================================================= */}

      <StickyActionCard
        icon={
          <CreditCard
            size={16}
            strokeWidth={1.8}
          />
        }
        title="Kelola akun kas & rekening"
        description="Tambahkan dan kelola akun kas, bank, dan e-wallet yang tersedia."
        action={
          <ActionButton
            icon={Plus}
            onClick={onCreate}
            size="sm"
          >
            Tambah Akun Kas
          </ActionButton>
        }
      />
    </div>
  );
}
