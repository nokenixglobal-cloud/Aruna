// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/components/approval-group-header.tsx
// ==========================================================

"use client";

import {
  Briefcase,
  CheckCircle2,
  Layers3,
} from "lucide-react";

import {
  getIcon,
} from "@/constants/icons";

import IconAction from "@/components/ui/buttons/IconAction";

import type {
  ApprovalMenuGroup,
} from "../types/approval-config.types";


/* =====================================================
   PROPS
===================================================== */

interface ApprovalGroupHeaderProps {

  group:
    ApprovalMenuGroup;

  groupIndex:
    number;

  isOpen:
    boolean;

  totalMenus:
    number;

  supportedCount:
    number;

  normalCount:
    number;

  onToggle:
    () => void;

}


/* =====================================================
   COMPONENT
===================================================== */

export default function ApprovalGroupHeader({

  group,

  groupIndex,

  isOpen,

  totalMenus,

  supportedCount,

  normalCount,

  onToggle,

}: ApprovalGroupHeaderProps) {

  const isCompany =
    group.type !== "bidang_usaha";


  /* ===================================================
     COMPANY ROOT
  =================================================== */

  const companyRoot =
    isCompany
      ? group.menus[0]
      : null;


  /* ===================================================
     TITLE
  =================================================== */

  const title =
    isCompany
      ? (
          companyRoot?.menu.label ??
          "Menu Level Company"
        )
      : (
          group.bidangUsaha?.nama ??
          "Bidang Usaha"
        );


  /* ===================================================
     GROUP ICON
  =================================================== */

  const groupIconName =
    isCompany
      ? companyRoot?.menu.icon
      : group.bidangUsaha?.icon;


  const GroupIcon =
    getIcon(
      groupIconName,
    ) ?? Briefcase;


  /* ===================================================
     DESCRIPTION
  =================================================== */

  const description =
    isCompany
      ? (
          companyRoot?.menu.description ??
          "Menu dasar yang tersedia untuk seluruh company"
        )
      : (
          group.bidangUsaha?.keterangan ??
          "Menu yang tersedia berdasarkan konfigurasi bidang usaha"
        );


  /* ===================================================
     GROUP NUMBER
  =================================================== */

  const displayNumber =
    groupIndex + 1;


  /* ===================================================
     RENDER
  =================================================== */

  return (

    <div
      className="
        relative
        overflow-hidden
        border-b
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
      "
    >

      {/* =================================================
          BACKGROUND GLOW
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -right-20
          -top-24
          h-52
          w-52
          rounded-full
          bg-[var(--primary)]
          opacity-[0.06]
          blur-3xl
        "
      />


      {/* =================================================
          BOTTOM ACCENT
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          h-px
          w-40
          opacity-70
        "
        style={{
          background:
            `
              linear-gradient(
                90deg,
                var(--primary),
                transparent
              )
            `,
        }}
      />


      {/* =================================================
          HEADER CONTENT
      ================================================= */}

      <div
        className="
          relative
          flex
          items-center
          gap-3
          px-4
          py-4
          sm:px-5
          sm:py-5
        "
      >

        {/* =================================================
            EXPAND / COLLAPSE
        ================================================= */}

        <IconAction

          variant={
            isOpen
              ? "chevron-down"
              : "chevron-right"
          }

          size="sm"

          title={
            isOpen
              ? "Tutup"
              : "Buka"
          }

          onClick={
            onToggle
          }

        />


        {/* =================================================
            GROUP ICON
        ================================================= */}

        <div
          className="
            flex
            h-11
            w-11
            shrink-0
            items-center
            justify-center
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            text-[var(--primary)]
            shadow-sm
          "
        >

          <GroupIcon
            size={20}
            strokeWidth={1.9}
          />

        </div>


        {/* =================================================
            CONTENT
        ================================================= */}

        <div
          className="
            min-w-0
            flex-1
          "
        >

          {/* ===============================================
              TITLE + NUMBER + CODE
          =============================================== */}

          <div
            className="
              flex
              min-w-0
              items-center
              gap-2
            "
          >

            <h3
              className="
                truncate
                text-sm
                font-bold
                text-[var(--fg)]
                sm:text-base
              "
            >
              {title}
            </h3>


            {/* =============================================
                GROUP NUMBER
            ============================================= */}

            <span
              className="
                inline-flex
                shrink-0
                items-center
                justify-center
                rounded-full
                bg-[var(--primary)]/10
                px-2
                py-0.5
                text-[10px]
                font-bold
                text-[var(--primary)]
              "
            >
              {displayNumber}
            </span>


            {/* =============================================
                BIDANG USAHA CODE
            ============================================= */}

            {!isCompany &&
              group.bidangUsaha && (

                <span
                  className="
                    hidden
                    shrink-0
                    rounded-lg
                    border
                    border-[var(--primary)]/20
                    bg-[var(--brand-primary-soft)]
                    px-2
                    py-1
                    font-mono
                    text-[10px]
                    font-bold
                    text-[var(--primary)]
                    sm:inline-flex
                  "
                >
                  {
                    group.bidangUsaha.kode
                  }
                </span>

              )}

          </div>


          {/* ===============================================
              APPROVAL SUMMARY
              
              Baris yang sejajar dengan menu sebelumnya
              sekarang HANYA berisi informasi approval.
          =============================================== */}

          <div
            className="
              mt-1.5
              flex
              min-w-0
              flex-wrap
              items-center
              gap-x-2
              gap-y-1
              text-xs
              leading-5
            "
          >

            {/* =============================================
                TOTAL MENU
            ============================================= */}

            <span
              className="
                inline-flex
                items-center
                gap-1
                font-medium
                text-[var(--fg)]
              "
            >

              <Layers3
                size={13}
                className="
                  text-[var(--primary)]
                "
              />

              {totalMenus} menu

            </span>


            <span
              className="
                text-[var(--text-muted)]
              "
            >
              |
            </span>


            {/* =============================================
                APPROVAL COUNT
            ============================================= */}

            <span
              className="
                inline-flex
                items-center
                gap-1
                font-semibold
                text-[var(--primary)]
              "
            >

              <CheckCircle2
                size={13}
              />

              {supportedCount} menggunakan approval

            </span>


            {/* =============================================
                NORMAL COUNT
            ============================================= */}

            {normalCount > 0 && (

              <>

                <span
                  className="
                    text-[var(--text-muted)]
                  "
                >
                  |
                </span>

                <span
                  className="
                    text-[var(--text-soft)]
                  "
                >
                  {normalCount} normal
                </span>

              </>

            )}

          </div>


          {/* ===============================================
              DESCRIPTION
              
              KHUSUS KETERANGAN:
              Diletakkan di baris paling bawah.
          =============================================== */}

          <div
            className="
              mt-0.5
              min-w-0
              truncate
              text-[11px]
              leading-4
              text-[var(--text-soft)]
              sm:text-xs
            "
          >
            {description}
          </div>

        </div>

      </div>

    </div>

  );

}

