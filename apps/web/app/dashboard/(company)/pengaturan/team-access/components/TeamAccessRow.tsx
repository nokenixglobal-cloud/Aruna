//======================================================================
// apps\web\app\dashboard\(company)\pengaturan\team-access\components\TeamAccessRow.tsx
//======================================================================

"use client";

import {
  Eye,
  KeyRound,
  Pencil,
  ShieldCheck,
  ShieldOff,
  Trash2,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import type {
  TeamAccessGroup,
  TeamAccessMember,
} from "../types/teamAccess";


/* ============================================================
   PROPS
============================================================ */

interface Props {
  index: number;

  member: TeamAccessMember;

  group: TeamAccessGroup;

  onCreateAccess: (
    member: TeamAccessMember,
    group: TeamAccessGroup,
  ) => void;

  onEditAccess: (
    member: TeamAccessMember,
    group: TeamAccessGroup,
  ) => void;

  onRemoveAccess: (
    member: TeamAccessMember,
  ) => void;

  onToggleActive: (
    member: TeamAccessMember,
  ) => void;
}


/* ============================================================
   HELPERS
============================================================ */

function formatTanggalMasuk(
  value?: string | null,
) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat(
    "id-ID",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}


/* ============================================================
   ACCESS LABEL
============================================================ */

function getAccessLabel(
  member: TeamAccessMember,
) {
  if (!member.has_account) {
    return "Belum Ada Akun";
  }

  if (member.status_aktif === 0) {
    return "Nonaktif";
  }

  if (
    member.has_employee_role &&
    member.has_access
  ) {
    return "Aktif";
  }

  return "Belum Diatur";
}


/* ============================================================
   ACCESS CLASS
============================================================ */

function getAccessClass(
  member: TeamAccessMember,
) {
  if (!member.has_account) {
    return `
      border-[var(--warning)]/20
      bg-[color-mix(in_srgb,var(--warning)_8%,transparent)]
      text-[var(--warning)]
    `;
  }

  if (member.status_aktif === 0) {
    return `
      border-[var(--danger)]/20
      bg-[color-mix(in_srgb,var(--danger)_8%,transparent)]
      text-[var(--danger)]
    `;
  }

  if (
    member.has_employee_role &&
    member.has_access
  ) {
    return `
      border-[var(--success)]/20
      bg-[color-mix(in_srgb,var(--success)_8%,transparent)]
      text-[var(--success)]
    `;
  }

  return `
    border-[var(--warning)]/20
    bg-[color-mix(in_srgb,var(--warning)_8%,transparent)]
    text-[var(--warning)]
  `;
}


/* ============================================================
   COMPONENT
============================================================ */

export default function TeamAccessRow({
  index,
  member,
  group,
  onCreateAccess,
  onEditAccess,
  onRemoveAccess,
  onToggleActive,
}: Props) {

  const accessLabel =
    getAccessLabel(member);

  const accessClass =
    getAccessClass(member);


  /* ==========================================================
     ACTIONS
  ========================================================== */

  const actions = [];


  /*
   * DETAIL
   */

  actions.push({
    label: "Detail",
    icon: (
      <Eye size={16} />
    ),
    onClick: () =>
      onEditAccess(
        member,
        group,
      ),
  });


  /*
   * AKSES BELUM TERSEDIA
   */

  if (
    !member.has_account ||
    !member.has_employee_role
  ) {

    actions.push({
      label: "Berikan Akses",
      icon: (
        <KeyRound size={16} />
      ),
      onClick: () =>
        onCreateAccess(
          member,
          group,
        ),
    });

  } else {

    /*
     * EDIT ACCESS
     */

    actions.push({
      label: member.has_access ? "Edit Akses" : "Atur Role & Akses",
      icon: (
        <Pencil size={16} />
      ),
      onClick: () =>
        onEditAccess(
          member,
          group,
        ),
    });


    /*
     * TOGGLE ACTIVE
     */

    actions.push({
      label:
        member.status_aktif === 1
          ? "Nonaktifkan Akun"
          : "Aktifkan Akun",

      icon:
        member.status_aktif === 1
          ? (
              <ShieldOff size={16} />
            )
          : (
              <ShieldCheck size={16} />
            ),

      onClick: () =>
        onToggleActive(member),
    });


    /*
     * REMOVE ACCESS
     */

    actions.push({
      label: "Hapus Akses",
      icon: (
        <Trash2 size={16} />
      ),
      danger: true,
      onClick: () =>
        onRemoveAccess(member),
    });
  }


  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <GlassCard
      className="
        overflow-visible
        px-3
        py-2.5
        transition-all
        duration-200
        hover:border-[var(--brand-primary)]/30
      "
    >

      <div
        className="
          grid
          grid-cols-[28px_36px_minmax(0,1fr)_auto]
          items-center
          gap-2
          sm:grid-cols-[32px_36px_minmax(220px,1fr)_150px_150px_120px]
          sm:gap-3
        "
      >

        {/* ====================================================
            NUMBER
        ==================================================== */}

        <div
          className="
            flex
            items-center
            justify-center
          "
        >
          <span
            className="
              font-mono
              text-[11px]
              text-[var(--text-soft)]
            "
          >
            {index}.
          </span>
        </div>


        {/* ====================================================
            ROW ACTION
        ==================================================== */}

        <div
          className="
            flex
            items-center
            justify-start
          "
        >
          <RowActionMenu
            actions={actions}
          />
        </div>


        {/* ====================================================
            EMPLOYEE
        ==================================================== */}

        <div
          className="
            min-w-0
          "
        >

          <p
            className="
              truncate
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            {member.nama}
          </p>


          <div
            className="
              mt-0.5
              flex
              min-w-0
              items-center
              gap-1.5
            "
          >
            <span
              className="
                truncate
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              {member.jabatan_name ||
                "Belum ada jabatan"}
            </span>

            <span
              className="
                shrink-0
                text-[10px]
                text-[var(--text-muted)]
              "
            >
              [Jabatan]
            </span>
          </div>

          <div className="mt-1 flex flex-wrap gap-1">
            {member.role_assignments?.length ? (
              member.role_assignments.map((role, roleIndex) => (
                <span
                  key={`${role.kind ?? "role"}-${role.id ?? role.name}-${roleIndex}`}
                  title={`${role.name}${role.scope_code ? ` · ${role.scope_code}` : ""}`}
                  className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-2 py-0.5 text-[9px] font-medium text-[var(--text-soft)]"
                >
                  {role.name}
                  {role.scope_code ? ` · ${role.scope_code}` : ""}
                </span>
              ))
            ) : (
              <span className="text-[9px] text-[var(--text-muted)]">Belum ada role</span>
            )}
          </div>


          {/* MOBILE EMAIL */}

          <p
            className="
              mt-0.5
              truncate
              text-[10px]
              text-[var(--text-muted)]
              sm:hidden
            "
          >
            {member.email || "-"}
          </p>

        </div>


        {/* ====================================================
            NO HP
        ==================================================== */}

        <div
          className="
            hidden
            min-w-0
            sm:block
          "
        >
          <p
            className="
              truncate
              text-xs
              text-[var(--fg)]
            "
          >
            {member.no_hp || "-"}
          </p>
        </div>


        {/* ====================================================
            TANGGAL MASUK
        ==================================================== */}

        <div
          className="
            hidden
            min-w-0
            sm:block
          "
        >
          <p
            className="
              truncate
              text-xs
              text-[var(--text-soft)]
            "
          >
            {formatTanggalMasuk(
              member.created_at,
            )}
          </p>
        </div>


        {/* ====================================================
            ACCESS STATUS
        ==================================================== */}

        <div
          className="
            justify-self-end
            sm:justify-self-start
          "
        >
          <span
            className={`
              inline-flex
              items-center
              rounded-full
              border
              px-2.5
              py-1
              text-[10px]
              font-semibold
              ${accessClass}
            `}
          >
            {accessLabel}
          </span>
        </div>

      </div>


      {/* ======================================================
          MOBILE META
      ====================================================== */}

      <div
        className="
          mt-2
          ml-[66px]
          flex
          items-center
          gap-2
          sm:hidden
        "
      >

        <span
          className="
            truncate
            text-[10px]
            text-[var(--text-soft)]
          "
        >
          {member.no_hp || "No. HP -"}
        </span>

        <span
          className="
            text-[var(--border-soft)]
          "
        >
          |
        </span>

        <span
          className="
            truncate
            text-[10px]
            text-[var(--text-soft)]
          "
        >
          {formatTanggalMasuk(
            member.created_at,
          )}
        </span>

      </div>

    </GlassCard>
  );
}
