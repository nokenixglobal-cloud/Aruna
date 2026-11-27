// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/components/approval-config-table.tsx
// ==========================================================

"use client";

import { useEffect, useState } from "react";
import { Layers3 } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import ApprovalGroupCard from "./approval-group-card";
import ApprovalConfigEmpty from "./approval-config-empty";
import type { ApprovalConfig, ApprovalGroupChanges, ApprovalMenuGroup } from "../types/approval-config.types";

/* =====================================================
   PROPS
===================================================== */

interface ApprovalConfigTableProps {
  groups: ApprovalMenuGroup[];
  configMap: Map<string, ApprovalConfig>;
  savingMenuId: string | null;
  savingGroupKey: string | null;
  pendingChanges: Record<string, ApprovalGroupChanges>;
  openGroup: Record<string, boolean>;
  onToggleGroup: ( key: string ) => void;
  onToggleMenu: (
    groupKey: string,
    menuId: string,
    enabled: boolean,
  ) => void;
  onSaveGroup: (
    groupKey: string,
  ) => Promise<void>;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function ApprovalConfigTable({
  groups,
  configMap,
  savingMenuId,
  savingGroupKey,
  pendingChanges,
  openGroup,
  onToggleGroup,
  onToggleMenu,
  onSaveGroup,
}: ApprovalConfigTableProps) {


  /* ===================================================
     COMPANY MENU OPEN STATE
     
     Hanya menyimpan expansion menu Company.
     
     Parent / feature tetap berupa compact row,
     bukan card.
  =================================================== */

  const [
    openCompanyMenus,
    setOpenCompanyMenus,
  ] = useState<
    Record<string, boolean>
  >({});

  /* ===================================================
     ACTIVE GROUP
    
     Digunakan untuk mendeteksi perpindahan card.
  =================================================== */

  const openGroupKey =
    groups.find(
      (group) =>
        Boolean(
          openGroup[
            group.key
          ],
        ),
    )?.key ?? null;


  /* ===================================================
     RESET COMPANY EXPANSION
     
     Ketika user pindah ke group lain,
     expansion submenu dari group sebelumnya
     tidak dibawa ke group berikutnya.
  =================================================== */

  useEffect(() => {
    setOpenCompanyMenus(
      {},
    );

  }, [
    openGroupKey,
  ]);


  /* ===================================================
     TOGGLE COMPANY MENU
     
     Parent Company tetap bisa dibuka / ditutup
     secara independen di dalam group yang sedang
     aktif.
  =================================================== */

  const toggleCompanyMenu =
    (
      menuId: string,
    ) => {

      setOpenCompanyMenus(
        (previous) => ({
          ...previous,
          [menuId]:
            !previous[menuId],
        }),
      );
    };

  /* ===================================================
     EMPTY
  =================================================== */

  if (
    groups.length === 0
  ) {

    return (
      <GlassCard
        className="
          overflow-hidden
          px-5
          py-12
          sm:px-6
          sm:py-16
        "
      >
        <ApprovalConfigEmpty
          icon={
            <Layers3
              size={24}
            />
          }
          title="Tidak ada menu"
          message="
            Tidak ada menu yang sesuai
            dengan pencarian.
          "
        />
      </GlassCard>
    );
  }


  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        space-y-5
      "
    >
      {groups.map(
        (
          group,
          groupPosition,
        ) => {
          const isCompany = group.type === "company";
          const isAddon = group.type === "addon";
          const sectionChanged = groups[groupPosition - 1]?.type !== group.type;
          return (
            <ApprovalGroupCard
              key={group.key}
              group={group}
              groupIndex={groupPosition}
              showSectionHeader={sectionChanged}
              sectionLabel={
                isAddon
                  ? "Menu Add-on Level 4"
                  : isCompany
                    ? "Menu Level Company"
                    : "Menu Level Bidang Usaha"
              }

              sectionDescription={
                isAddon
                  ? "Modul add-on mandiri yang dapat diaktifkan untuk mendukung alur approval."
                  : isCompany
                    ? "Menu utama yang berlaku secara umum pada level company."
                    : "Menu yang dikonfigurasi berdasarkan bidang usaha."
              }

              configMap={configMap}
              savingMenuId={savingMenuId}
              savingGroupKey={savingGroupKey}
              pendingChanges={pendingChanges}
              isOpen={
                Boolean(
                  openGroup[
                    group.key
                  ],
                )
              }
              openCompanyMenus={openCompanyMenus}
              onToggleCompanyMenu={toggleCompanyMenu}
              onToggleGroup={() => {

                /*
                 * Parent hook bertanggung jawab
                 * memastikan hanya satu group yang
                 * terbuka pada satu waktu.
                 */
                onToggleGroup(
                  group.key,
                );

              }}
              onToggleMenu={onToggleMenu}
              onSaveGroup={onSaveGroup}
            />
          );
        },
      )}
    </div>
  );
}

