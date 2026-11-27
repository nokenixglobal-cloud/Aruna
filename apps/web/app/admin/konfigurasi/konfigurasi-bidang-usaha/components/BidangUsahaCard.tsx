//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-bidang-usaha\components\BidangUsahaCard.tsx
//======================================================

"use client";

import { useMemo, useState } from "react";

import {
  Briefcase,
  Plus,
  Save,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import AddMenuForm from "./AddMenuForm";
import MenuChildren from "./MenuChildren";

import type {
  BidangUsahaCardProps,
} from "../types/menu.types";

/* =====================================================
   COMPONENT
===================================================== */

export default function BidangUsahaCard({
  bidang,
  menus,
}: BidangUsahaCardProps) {
  /* =====================================================
     STATE
  ===================================================== */

  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  /* =====================================================
     DATA
  ===================================================== */

  const children = useMemo(
    () =>
      menus.getChildren(
        bidang.id,
        null,
      ),
    [menus, bidang.id],
  );

  const bidangIndex =
    menus.bidangUsaha.findIndex(
      (item) =>
        item.id === bidang.id,
    ) + 1;

  const hasChanges =
    menus.isConfigDirty(
      bidang.id,
    );

  const isSaving =
    menus.saving &&
    menus.savingBidangUsahaId ===
      bidang.id;

  /* =====================================================
     RETURN
  ===================================================== */

  return (
    <GlassCard className="overflow-hidden">
      {/* ======================================
          HEADER
      ====================================== */}

      <div
        className="
          relative
          flex
          items-center
          gap-3
          overflow-hidden
          border-b
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-5
          py-3
        "
      >
        {/* Theme glow */}

        <div
          className="
            pointer-events-none
            absolute
            -right-10
            -top-12
            h-28
            w-28
            rounded-full
            opacity-10
            blur-3xl
          "
          style={{
            background:
              "var(--primary)",
          }}
        />

        {/* Theme accent */}

        <div
          className="
            pointer-events-none
            absolute
            bottom-0
            left-0
            h-px
            w-20
            opacity-60
          "
          style={{
            background: `
              linear-gradient(
                90deg,
                var(--primary),
                transparent
              )
            `,
          }}
        />

        <div className="relative z-10 flex w-full items-center gap-3">
          {/* CHEVRON */}

          <IconAction
            variant={
              open
                ? "chevron-down"
                : "chevron-right"
            }
            size="sm"
            title={
              open
                ? "Tutup Bidang Usaha"
                : "Buka Bidang Usaha"
            }
            onClick={() =>
              setOpen(
                (prev) => !prev,
              )
            }
          />

          {/* ROW ACTION */}

          <RowActionMenu
            actions={[
              {
                label:
                  "Tambah Menu",
                icon: (
                  <Plus size={16} />
                ),
                onClick: () =>
                  setAdding(true),
              },
              {
                label:
                  "Hapus Konfigurasi",
                danger: true,
                onClick: () =>
                  menus.requestDeleteBidangUsaha(
                    bidang.id,
                  ),
              },
            ]}
          />

          {/* INFO */}

          <div
            className="
              flex
              min-w-0
              flex-1
              items-center
              gap-3
            "
          >
            {/* INDEX */}

            <span
              className="
                w-7
                shrink-0
                text-sm
                font-bold
                text-[var(--primary)]
              "
            >
              {bidangIndex}.
            </span>

            {/* ICON */}

            <span
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                text-[var(--primary)]
                shadow-sm
              "
            >
              <Briefcase size={17} />
            </span>

            {/* NAME */}

            <div className="min-w-0 flex-1">
              <div
                className="
                  truncate
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {bidang.nama}
              </div>

              <div
                className="
                  mt-0.5
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                {children.length} menu tersedia
              </div>
            </div>

            {/* CODE */}

            <div
              className="
                shrink-0
                rounded-lg
                border
                border-[var(--primary)]/20
                bg-[var(--brand-primary-soft)]
                px-2.5
                py-1
                font-mono
                text-[10px]
                font-semibold
                text-[var(--primary)]
              "
            >
              {bidang.kode}
            </div>
          </div>
        </div>
      </div>

      {/* ======================================
          BODY
      ====================================== */}

      {open && (
        <div
          className="
            space-y-4
            bg-[var(--card)]
            px-5
            py-4
          "
        >
          {/* ADD MENU */}

          {adding && (
            <AddMenuForm
              bidangUsahaId={
                bidang.id
              }
              parentId={null}
              menus={menus}
              onClose={() =>
                setAdding(false)
              }
            />
          )}

          {/* MENU TREE */}

          <MenuChildren
            bidangUsahaId={
              bidang.id
            }
            parentId={null}
            menus={menus}
          />

          {/* ======================================
              SAVE
          ====================================== */}

          <div
            className="
              flex
              justify-end
              border-t
              border-[var(--border-soft)]
              pt-4
            "
          >
            <ActionButton
              size="sm"
              icon={Save}
              loading={isSaving}
              disabled={!hasChanges}
              onClick={() =>
                menus.requestSaveConfig(
                  bidang.id,
                )
              }
            >
              Simpan
            </ActionButton>
          </div>
        </div>
      )}
    </GlassCard>
  );
}