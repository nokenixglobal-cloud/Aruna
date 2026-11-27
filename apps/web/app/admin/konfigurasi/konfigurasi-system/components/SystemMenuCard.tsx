//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-system\components\SystemMenuCard.tsx
//======================================================

"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  CheckCircle2,
  FolderTree,
  Plus,
  Save,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import AddMenuForm from "./AddMenuForm";
import MenuChildren from "./MenuChildren";
import SystemMenuConfirmModal, { type SystemMenuConfirmation } from "./SystemMenuConfirmModal";

import type {
  SystemMenuCardProps,
} from "../types/menu.types";

/* =====================================================
   COMPONENT
===================================================== */

export default function SystemMenuCard({
  menus,
}: SystemMenuCardProps) {

  /* ===================================================
     STATE
  =================================================== */

  const [
    open,
    setOpen,
  ] = useState(true);

  const [addRequest, setAddRequest] = useState<{ parentId: string | null } | null>(null);
  const [confirmation, setConfirmation] = useState<SystemMenuConfirmation | null>(null);

  /* ===================================================
     DATA
  =================================================== */

  const rootMenus =
    useMemo(
      () =>
        menus.getChildren(
          null,
        ),
      [menus],
    );

  const hasChanges =
    menus.isDirty();

  const requestAdd = (parentId: string | null) => {
    if (menus.loading || menus.saving) return;
    setOpen(true);
    setAddRequest({ parentId });
  };

  const confirmAction = async () => {
    if (!confirmation || menus.saving) return;

    if (confirmation.type === "delete") {
      menus.removeMenu(confirmation.menuId);
      setConfirmation(null);
      return;
    }

    const saved = await menus.saveConfig();
    if (saved) setConfirmation(null);
  };

  /* ===================================================
     RETURN
  =================================================== */

  return (
    <div className="space-y-4">
      <GlassCard
        className="
          overflow-hidden
          p-0
        "
      >

      {/* ==============================================
          HEADER
      ============================================== */}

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

        <div
          className="
            relative
            z-10
            flex
            w-full
            items-center
            gap-3
          "
        >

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
                ? "Tutup Menu System"
                : "Buka Menu System"
            }
            onClick={() =>
              setOpen(
                (prev) =>
                  !prev,
              )
            }
          />

          <div className="relative z-20 shrink-0">
            <RowActionMenu
              actions={[
                {
                  label: "Tambah Menu",
                  icon: <Plus size={16} />,
                  onClick: () => requestAdd(null),
                },
              ]}
            />
          </div>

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
            <FolderTree
              size={17}
            />
          </span>

          {/* INFO */}

          <div
            className="
              min-w-0
              flex-1
            "
          >

            <div
              className="
                truncate
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Menu System
            </div>

            <div
              className="
                mt-0.5
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              {rootMenus.length} menu utama
            </div>

          </div>

          {/* COUNT */}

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
            {menus.config.menu_ids.length}
            {" "}
            aktif
          </div>

        </div>

      </div>

      {/* ==============================================
          BODY
      ============================================== */}

      {open && (

        <div
          className="
            space-y-4
            bg-[var(--card)]
            px-5
            py-4
          "
        >

          {/* ROOT MENU TREE */}

          <MenuChildren
            parentId={
              null
            }
            menus={
              menus
            }
            onRequestAdd={requestAdd}
            onRequestDelete={(menuId, menuLabel) =>
              setConfirmation({ type: "delete", menuId, menuLabel })
            }
          />

          {/* EMPTY */}

          {rootMenus.length === 0 && (

            <div
              className="
                rounded-2xl
                border
                border-dashed
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-5
                py-10
                text-center
              "
            >

              <FolderTree
                size={24}
                className="
                  mx-auto
                  text-[var(--text-muted)]
                "
              />

              <p
                className="
                  mt-3
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Belum ada Menu System
              </p>

              <p
                className="
                  mt-1
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Gunakan menu aksi pada judul Menu System untuk memilih menu utama.
              </p>

            </div>

          )}

        </div>

      )}

      </GlassCard>

      <AddMenuForm
        open={Boolean(addRequest)}
        parentId={addRequest?.parentId ?? null}
        menus={menus}
        onClose={() => setAddRequest(null)}
      />

      <SystemMenuConfirmModal
        open={Boolean(confirmation)}
        action={confirmation}
        loading={menus.saving}
        errorMessage={confirmation?.type === "save" ? menus.errorMessage : null}
        onClose={() => {
          if (!menus.saving) setConfirmation(null);
        }}
        onConfirm={confirmAction}
      />

      <StickyActionCard
        className="w-full"
        icon={hasChanges || menus.saving ? <Save size={18} /> : <CheckCircle2 size={18} />}
        title={menus.saving ? "Menyimpan konfigurasi" : hasChanges ? "Perubahan belum disimpan" : "Konfigurasi sudah tersimpan"}
        description={menus.saving ? "Mohon tunggu hingga proses penyimpanan selesai." : hasChanges ? "Simpan perubahan untuk memperbarui menu System." : "Perubahan konfigurasi menu akan disimpan di sini."}
        action={
          <ActionButton
            icon={Save}
            loading={menus.saving}
            disabled={!hasChanges || menus.loading || menus.saving}
            onClick={() => setConfirmation({ type: "save" })}
          >
            Simpan
          </ActionButton>
        }
      />
    </div>
  );
}
