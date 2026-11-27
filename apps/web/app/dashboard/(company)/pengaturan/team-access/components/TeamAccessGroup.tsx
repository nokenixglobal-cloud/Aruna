//======================================================================
// apps\web\app\dashboard\(company)\pengaturan\team-access\components\TeamAccessGroup.tsx
//======================================================================

"use client";

import { useState } from "react";

import {
  Building2,
  Users,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import IconAction from "@/components/ui/buttons/IconAction";

import TeamAccessRow from "./TeamAccessRow";

import type {
  TeamAccessGroup as TeamAccessGroupType,
  TeamAccessMember,
} from "../types/teamAccess";


/* ============================================================
   PROPS
============================================================ */

interface Props {
  group: TeamAccessGroupType;

  onCreateAccess: (
    member: TeamAccessMember,
    group: TeamAccessGroupType,
  ) => void;

  onEditAccess: (
    member: TeamAccessMember,
    group: TeamAccessGroupType,
  ) => void;

  onRemoveAccess: (
    member: TeamAccessMember,
  ) => void;

  onToggleActive: (
    member: TeamAccessMember,
  ) => void;
}


/* ============================================================
   COMPONENT
============================================================ */

export default function TeamAccessGroup({
  group,
  onCreateAccess,
  onEditAccess,
  onRemoveAccess,
  onToggleActive,
}: Props) {

  const [
    expanded,
    setExpanded,
  ] = useState(true);


  const isCompany =
    group.placement_type ===
    "company";


  return (
    <GlassCard
      className="
        overflow-hidden
        p-0
      "
    >

      {/* ======================================================
          GROUP HEADER
      ====================================================== */}

      <div
        className="
          flex
          items-center
          gap-2
          px-3
          py-3
          sm:px-4
        "
      >

        <IconAction
          variant={
            expanded
              ? "chevron-down"
              : "chevron-right"
          }
          style="ghost"
          size="sm"
          onClick={() =>
            setExpanded(
              current => !current,
            )
          }
        />


        {/* ICON */}

        <div
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-[var(--brand-primary-soft)]
            text-[var(--brand-primary)]
          "
        >
          {isCompany ? (
            <Building2 size={17} />
          ) : (
            <Users size={17} />
          )}
        </div>


        {/* NAME */}

        <button
          type="button"
          onClick={() =>
            setExpanded(
              current => !current,
            )
          }
          className="
            min-w-0
            flex-1
            text-left
          "
        >

          <h3
            className="
              truncate
              text-sm
              font-bold
              text-[var(--fg)]
            "
          >
            {group.name}
          </h3>

          <p
            className="
              mt-0.5
              text-[10px]
              uppercase
              tracking-[0.14em]
              text-[var(--text-soft)]
            "
          >
            {isCompany
              ? "Company"
              : "Unit Usaha"}
          </p>

        </button>


        {/* ====================================================
            SUMMARY
        ==================================================== */}

        <div
          className="
            hidden
            items-center
            gap-2
            sm:flex
          "
        >

          <span
            className="
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-2.5
              py-1
              text-[10px]
              font-medium
              text-[var(--text-soft)]
            "
          >
            {group.total_members} Karyawan
          </span>


          {group.total_with_access > 0 && (

            <span
              className="
                rounded-full
                border
                border-[var(--success)]/20
                bg-[color-mix(in_srgb,var(--success)_8%,transparent)]
                px-2.5
                py-1
                text-[10px]
                font-semibold
                text-[var(--success)]
              "
            >
              {group.total_with_access} Akses
            </span>

          )}


          {group.total_without_access > 0 && (

            <span
              className="
                rounded-full
                border
                border-[var(--warning)]/20
                bg-[color-mix(in_srgb,var(--warning)_8%,transparent)]
                px-2.5
                py-1
                text-[10px]
                font-semibold
                text-[var(--warning)]
              "
            >
              {group.total_without_access} Belum Akses
            </span>

          )}

        </div>


        {/* MOBILE COUNT */}

        <div
          className="
            shrink-0
            rounded-full
            border
            border-[var(--brand-primary)]/20
            bg-[var(--brand-primary-soft)]
            px-2.5
            py-1
            text-[10px]
            font-semibold
            text-[var(--brand-primary)]
            sm:hidden
          "
        >
          {group.total_members}
        </div>

      </div>


      {/* ======================================================
          GROUP CONTENT
      ====================================================== */}

      {expanded && (

        <div
          className="
            border-t
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]/40
            p-2
            sm:p-3
          "
        >

          {/* ==================================================
              COLUMN HEADER
          ================================================== */}

          <div
            className="
              hidden
              grid-cols-[32px_minmax(220px,1fr)_150px_150px_120px]
              items-center
              gap-3
              px-3
              pb-2
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.08em]
              text-[var(--text-soft)]
              sm:grid
            "
          >

            <span />

            <span>
              Karyawan
            </span>

            <span>
              No. HP
            </span>

            <span>
              Tanggal Masuk
            </span>

            <span>
              Akses
            </span>

          </div>


          {/* ==================================================
              MEMBERS
          ================================================== */}

          {group.members.length === 0 ? (

            <div
              className="
                rounded-2xl
                border
                border-dashed
                border-[var(--border-soft)]
                px-4
                py-10
                text-center
              "
            >

              <Users
                size={28}
                className="
                  mx-auto
                  text-[var(--text-soft)]
                "
              />

              <p
                className="
                  mt-3
                  text-sm
                  font-medium
                  text-[var(--text-soft)]
                "
              >
                Belum ada karyawan
              </p>

            </div>

          ) : (

            <div
              className="
                space-y-1.5
              "
            >

              {group.members.map(
                (
                  member,
                  index,
                ) => (

                  <TeamAccessRow
                    key={
                      member.manpower_id
                    }
                    index={
                      index + 1
                    }
                    member={member}
                    group={group}
                    onCreateAccess={
                      onCreateAccess
                    }
                    onEditAccess={
                      onEditAccess
                    }
                    onRemoveAccess={
                      onRemoveAccess
                    }
                    onToggleActive={
                      onToggleActive
                    }
                  />

                ),
              )}

            </div>

          )}

        </div>

      )}

    </GlassCard>
  );
}