// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/components/menu-selector.tsx
// ==========================================================

"use client";

import {
  CheckCircle2,
  Circle,
  ShieldCheck,
} from "lucide-react";

import {
  getIcon,
} from "@/constants/icons";

import StatusPill from "@/components/ui/common/StatusPill";
import Toggle from "@/components/ui/forms/Toggle";

import type {
  ApprovalMenuItem,
} from "../types/approval-config.types";


/* =====================================================
   PROPS
===================================================== */

interface MenuSelectorProps {

  item:
    ApprovalMenuItem;

  disabled?:
    boolean;

  /*
   * Nomor urut menu pada level tersebut.
   *
   * Contoh:
   * 1. Anggaran
   * 2. Pengeluaran
   * 3. Pengajuan Dana
   */
  index?:
    number;

  /*
   * Kedalaman hierarchy.
   *
   * 0 = root child
   * 1 = child dari parent
   * 2 = child berikutnya
   *
   * Semakin besar semakin ke kanan.
   */
  depth?:
    number;

  indentOffset?:
    number;

  onToggle:
    (
      menuId: string,
      enabled: boolean,
    ) => void;

}


/* =====================================================
   COMPONENT
===================================================== */

export default function MenuSelector({

  item,

  disabled = false,

  index,

  depth = 0,
  indentOffset = 0,
  onToggle,

}: MenuSelectorProps) {

  /* ===================================================
     MENU
  =================================================== */

  const menu =
    item.menu;


  const menuId =
    String(
      menu.id,
    );


  /* ===================================================
     APPROVAL STATE
  =================================================== */

  const enabled =
    item.supportApproval === true;


  /* ===================================================
     MENU ICON
  =================================================== */

  const MenuIcon =
    getIcon(
      menu.icon,
    ) ?? ShieldCheck;


  /* ===================================================
     DISPLAY NUMBER
  =================================================== */

  const displayNumber =
    typeof index === "number"
      ? `${index + 1}.`
      : null;


  /* ===================================================
     INDENT
     
     Hierarchy dibuat semakin ke kanan.
     
     0 = 0px
     1 = 28px
     2 = 56px
     dst.
  =================================================== */

  const indentStyle =
    {
      paddingLeft:
        `${depth * 28 + indentOffset}px`,
    };


  /* ===================================================
     TOGGLE
  =================================================== */

  const handleToggle =
    () => {

      if (
        disabled
      ) {
        return;
      }


      onToggle(
        menuId,
        !enabled,
      );

    };


  /* ===================================================
     KEYBOARD
  =================================================== */

  const handleKeyDown =
    (
      event:
        React.KeyboardEvent<HTMLDivElement>,
    ) => {

      if (
        event.key === "Enter" ||
        event.key === " "
      ) {

        event.preventDefault();


        if (
          !disabled
        ) {

          handleToggle();

        }

      }

    };


  /* ===================================================
     RENDER
  =================================================== */

  return (

    <div
      role="button"

      tabIndex={
        disabled
          ? -1
          : 0
      }

      aria-disabled={
        disabled
      }

      aria-pressed={
        enabled
      }

      onClick={
        handleToggle
      }

      onKeyDown={
        handleKeyDown
      }

      style={
        indentStyle
      }

      className={`
        group
        relative
        flex
        min-h-14
        w-full
        items-center
        gap-2.5
        border-b
        border-[var(--border-soft)]/70
        py-2
        pr-1
        text-left
        transition-colors
        last:border-b-0

        hover:bg-[var(--surface-soft)]/70

        focus:outline-none
        focus-visible:bg-[var(--surface-soft)]
        focus-visible:ring-1
        focus-visible:ring-inset
        focus-visible:ring-[var(--primary)]

        ${
          disabled
            ? `
              cursor-not-allowed
              opacity-60
            `
            : `
              cursor-pointer
            `
        }
      `}
    >

      {/* =================================================
          NUMBER
      ================================================= */}

      <span
        className="
          flex
          w-6
          shrink-0
          justify-end
          font-mono
          text-[11px]
          font-semibold
          tabular-nums
          text-[var(--text-muted)]
        "
      >
        {displayNumber}
      </span>


      {/* =================================================
          MENU ICON
      ================================================= */}

      <div
        className={`
          flex
          h-7
          w-7
          shrink-0
          items-center
          justify-center
          rounded-lg
          transition-colors

          ${
            enabled
              ? `
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              `
              : `
                bg-[var(--surface-soft)]
                text-[var(--primary)]
                group-hover:bg-[var(--primary)]/10
              `
          }
        `}
      >

        <MenuIcon
          size={15}
          strokeWidth={1.9}
        />

      </div>


      {/* =================================================
          MENU INFO
      ================================================= */}

      <div
        className="
          min-w-0
          flex-1
        "
      >

        {/* ===============================================
            MENU NAME
        =============================================== */}

        <div
          className="
            flex
            min-w-0
            items-center
            gap-2
          "
        >

          <span
            className="
              truncate
              text-base
              font-semibold
              leading-5
              text-[var(--fg)]
            "
          >
            {menu.label}
          </span>

        </div>


        {/* ===============================================
            MENU DESCRIPTION / DB INFO
        =============================================== */}

        <div
          className="
            mt-0.5
            flex
            min-w-0
            items-center
            gap-1.5
          "
        >

          {menu.route && (

            <span
              className="
                truncate
                text-[10px]
                leading-4
                text-[var(--text-soft)]
              "
            >
              {menu.route}
            </span>

          )}

          {menu.route &&
            menu.key && (

            <span
              aria-hidden="true"
              className="
                h-1
                w-1
                shrink-0
                rounded-full
                bg-[var(--border-soft)]
              "
            />

          )}

          {menu.key && (

            <span
              className="
                truncate
                font-mono
                text-[9px]
                leading-4
                text-[var(--text-muted)]
              "
            >
              {menu.key}
            </span>

          )}

        </div>

      </div>


      {/* =================================================
          STATUS
      ================================================= */}

      <div
        className="
          hidden
          shrink-0
          sm:flex
        "
        onClick={(
          event,
        ) =>
          event.stopPropagation()
        }
        onKeyDown={(
          event,
        ) =>
          event.stopPropagation()
        }
      >

        <StatusPill
          status={
            enabled
              ? "active"
              : "inactive"
          }

          label={
            enabled
              ? "Approval"
              : "Normal"
          }

          color={
            enabled
              ? "blue"
              : "gray"
          }

          size="xs"

          variant={enabled ? "soft" : "outline"}

          icon={
            enabled ? (

              <CheckCircle2
                size={11}
              />

            ) : (

              <Circle
                size={11}
              />

            )
          }
        />

      </div>


      {/* =================================================
          TOGGLE
      ================================================= */}

      <div
        className="
          shrink-0
        "
        onClick={(
          event,
        ) =>
          event.stopPropagation()
        }
        onKeyDown={(
          event,
        ) =>
          event.stopPropagation()
        }
      >

        <Toggle

          checked={
            enabled
          }

          onCheckedChange={(
            nextEnabled,
          ) => {

            if (
              disabled
            ) {
              return;
            }


            onToggle(
              menuId,
              nextEnabled,
            );

          }}

          disabled={
            disabled
          }

          loading={
            disabled
          }

          variant="success"

          size="sm"

          showIcon

          aria-label={
            enabled
              ? "Nonaktifkan Approval"
              : "Aktifkan Approval"
          }

        />

      </div>

    </div>

  );

}