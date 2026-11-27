//======================================================================
// apps\web\app\dashboard\(company)\pengaturan\team-access\components\TeamAccessList.tsx
//======================================================================

"use client";

import {
  Building2,
  RefreshCw,
  Users,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";

import TeamAccessGroup from "./TeamAccessGroup";

import type {
  TeamAccessGroup as TeamAccessGroupType,
  TeamAccessMember,
} from "../types/teamAccess";


/* ============================================================
   PROPS
============================================================ */

interface Props {
  groups: TeamAccessGroupType[];

  loading?: boolean;

  error?: string | null;

  onRefresh?: () => void;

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
   BACKEND MEMBER STATUS
============================================================ */

type BackendTeamAccessMember =
  TeamAccessMember & {
    manpower_status?: string | null;
  };


/* ============================================================
   FILTER APPROVED MEMBERS
============================================================ */

function getApprovedGroups(
  groups: TeamAccessGroupType[],
): TeamAccessGroupType[] {

  return groups
    .map((group) => {

      const approvedMembers =
        group.members.filter(
          (member) => {

            const manpower =
              member as BackendTeamAccessMember;

            return (
              String(
                manpower.manpower_status ??
                  "",
              )
                .trim()
                .toLowerCase() ===
              "approved"
            );
          },
        );

      if (
        approvedMembers.length === 0
      ) {
        return null;
      }

      return {
        ...group,

        members:
          approvedMembers,

        total_members:
          approvedMembers.length,

        total_with_access:
          approvedMembers.filter(
            (member) =>
              member.has_access,
          ).length,

        total_without_access:
          approvedMembers.filter(
            (member) =>
              !member.has_access,
          ).length,
      };
    })
    .filter(
      (
        group,
      ): group is TeamAccessGroupType =>
        group !== null,
    );
}


/* ============================================================
   COMPONENT
============================================================ */

export default function TeamAccessList({
  groups,
  loading = false,
  error,
  onRefresh,
  onCreateAccess,
  onEditAccess,
  onRemoveAccess,
  onToggleActive,
}: Props) {

  /* ==========================================================
     APPROVED ONLY
     
     Team Access hanya menampilkan karyawan yang
     sudah disetujui.
     
     Pengelompokan Company / Unit tetap mengikuti
     placement yang dikirim backend.
  ========================================================== */

  const approvedGroups =
    getApprovedGroups(groups);


  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {

    return (
      <div className="space-y-3">

        {[1, 2].map((item) => (

          <GlassCard
            key={item}
            className="
              overflow-hidden
              p-0
            "
          >

            <div
              className="
                animate-pulse
                px-4
                py-4
              "
            >

              <div
                className="
                  flex
                  items-center
                  gap-3
                "
              >

                <div
                  className="
                    h-9
                    w-9
                    rounded-xl
                    bg-[var(--surface-soft)]
                  "
                />

                <div
                  className="
                    flex-1
                    space-y-2
                  "
                >

                  <div
                    className="
                      h-4
                      w-40
                      rounded
                      bg-[var(--surface-soft)]
                    "
                  />

                  <div
                    className="
                      h-3
                      w-24
                      rounded
                      bg-[var(--surface-soft)]
                    "
                  />

                </div>

              </div>


              <div
                className="
                  mt-4
                  h-16
                  rounded-2xl
                  bg-[var(--surface-soft)]
                "
              />

              <div
                className="
                  mt-2
                  h-16
                  rounded-2xl
                  bg-[var(--surface-soft)]
                "
              />

            </div>

          </GlassCard>

        ))}

      </div>
    );
  }


  /* ==========================================================
     ERROR
  ========================================================== */

  if (error) {

    return (
      <GlassCard
        className="
          overflow-hidden
          p-0
        "
      >

        <div
          className="
            flex
            flex-col
            items-center
            justify-center
            px-5
            py-14
            text-center
          "
        >

          <div
            className="
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-2xl
              bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]
              text-[var(--danger)]
            "
          >
            <Users size={22} />
          </div>


          <h3
            className="
              mt-4
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Gagal memuat Pengguna & Akses
          </h3>


          <p
            className="
              mt-1
              max-w-md
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            {error}
          </p>


          {onRefresh && (

            <ActionButton
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              className="mt-5"
              onClick={onRefresh}
            >
              Coba Lagi
            </ActionButton>

          )}

        </div>

      </GlassCard>
    );
  }


  /* ==========================================================
     EMPTY
     
     Empty dihitung setelah filter approved.
  ========================================================== */

  if (!approvedGroups.length) {

    return (
      <GlassCard
        className="
          overflow-hidden
          p-0
        "
      >

        <div className="py-12">

          <EmptyState
            title="Belum Ada Karyawan"
            description="
              Belum ada karyawan yang disetujui
              untuk Company atau Unit Usaha ini.
            "
            icon={
              <Building2
                size={48}
                strokeWidth={1.5}
              />
            }
          />

        </div>

      </GlassCard>
    );
  }


  /* ==========================================================
     RENDER GROUPS
  ========================================================== */

  return (
    <div
      className="
        space-y-3
      "
    >

      {approvedGroups.map(
        (group) => (

          <TeamAccessGroup
            key={group.id}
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
  );
}
