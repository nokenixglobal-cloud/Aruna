// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/components/approval-group-card.tsx
// ==========================================================

"use client";

import {
  Briefcase,
  Building2,
  Puzzle,
  Save,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import QuickAction from "@/components/ui/buttons/QuickAction";
import ApprovalGroupHeader from "./approval-group-header";
import CompanyMenuTree, { buildCompanyTree } from "./company-menu-tree";
import BidangUsahaMenuGrid from "./bidang-usaha-menu-grid";
import type {
  ApprovalConfig,
  ApprovalGroupChanges,
  ApprovalMenuGroup,
  ApprovalMenuItem,
} from "../types/approval-config.types";


/* =====================================================
   PROPS
===================================================== */

interface ApprovalGroupCardProps {
  group: ApprovalMenuGroup;
  groupIndex: number;
  showSectionHeader: boolean;
  sectionLabel: string;
  sectionDescription: string;
  configMap: Map<string, ApprovalConfig>;
  savingMenuId: string | null;
  savingGroupKey: string | null;
  pendingChanges: Record<string, ApprovalGroupChanges>;
  isOpen: boolean;
  openCompanyMenus: Record<string, boolean>;
  onToggleCompanyMenu: (menuId: string) => void;
  onToggleGroup: () => void;
  onToggleMenu:
    (
      groupKey: string,
      menuId: string,
      enabled: boolean,
    ) => void;

  onSaveGroup:
    (
      groupKey: string,
    ) => Promise<void>;

}


/* =====================================================
   COMPONENT
===================================================== */

export default function ApprovalGroupCard({
  group,
  groupIndex,
  showSectionHeader,
  sectionLabel,
  sectionDescription,
  configMap,
  savingMenuId,
  savingGroupKey,
  pendingChanges,
  isOpen,
  openCompanyMenus,
  onToggleCompanyMenu,
  onToggleGroup,
  onToggleMenu,
  onSaveGroup,
}: ApprovalGroupCardProps) {
  const isCompany = group.type !== "bidang_usaha";
  const SectionIcon = group.type === "addon"
    ? Puzzle
    : isCompany
      ? Building2
      : Briefcase;


  /* ===================================================
     COMPANY TREE
  =================================================== */

  const companyTree =
    isCompany
      ? buildCompanyTree(
          group.menus,
        )
      : null;


  /* ===================================================
     APPROVAL ITEMS

     Hanya leaf / feature yang dihitung sebagai
     capability approval.
  =================================================== */

  const approvalItems =
    isCompany
      ? getCompanyApprovalItems(
          companyTree,
        )
      : getBidangUsahaApprovalItems(
          group.menus,
        );


  /* ===================================================
     SUMMARY
  =================================================== */

  const totalMenus = approvalItems.length;
  const supportedCount =
    approvalItems.filter(
      (item) =>
        getEffectiveApprovalValue(
          group.key,
          item,
          pendingChanges,
          configMap,
        ),
    ).length;


  const normalCount =
    Math.max(
      0,
      totalMenus -
        supportedCount,
    );


  /* ===================================================
     PENDING
  =================================================== */

  const groupPendingChanges =
    pendingChanges[
      group.key
    ] ?? {};

  const hasChanges =
    Object.keys(
      groupPendingChanges,
    ).length > 0;


  /* ===================================================
     SAVING
  =================================================== */

  const isSaving =
    savingGroupKey ===
    group.key;

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        space-y-3
      "
    >

      {showSectionHeader && (
        <SectionTitle
          title={sectionLabel}
          subtitle={sectionDescription}
          icon={<SectionIcon size={20} className="mt-0.5 text-[var(--primary)]" />}
          divider={false}
          className="!mb-0"
        />
      )}

      {/* =================================================
          GROUP CARD

          CARD HANYA UNTUK LEVEL GROUP.

          Isi menu di dalamnya TIDAK menggunakan card.
      ================================================= */}

      <GlassCard
        className="
          overflow-hidden
          p-0
        "
      >

        {/* =================================================
            GROUP HEADER
        ================================================= */}

        <ApprovalGroupHeader
          group={group}
          groupIndex={groupIndex}
          isOpen={isOpen}
          totalMenus={totalMenus}
          supportedCount={supportedCount}
          normalCount={normalCount}
          onToggle={onToggleGroup}
        />

        {/* =================================================
            GROUP BODY

            Tidak ada card tambahan.
            Tidak ada grid.
            Tidak ada rounded container.

            Hanya tree row.
        ================================================= */}

        {isOpen && (

          <div
            className="
              bg-[var(--card)]
            "
          >
            {isCompany && companyTree ? (
              <CompanyMenuTree
                parents={companyTree.children}
                groupKey={group.key}
                openCompanyMenus={openCompanyMenus}
                savingMenuId={savingMenuId}
                pendingChanges={groupPendingChanges}
                configMap={configMap}
                onToggleParent={onToggleCompanyMenu}
                onToggleMenu={onToggleMenu}
              />
            ) : (

              <BidangUsahaMenuGrid
                menus={group.menus}
                groupKey={group.key}
                savingMenuId={savingMenuId}
                pendingChanges={groupPendingChanges}
                configMap={configMap}
                onToggleMenu={onToggleMenu}
              />
            )}

            {/* =================================================
                SAVE BAR

                Tetap berada di dalam group card,
                tetapi bukan card baru.
            ================================================= */}

            {hasChanges && (

              <div
                className="
                  border-t
                  border-[var(--border-soft)]
                  px-3
                  py-3
                  sm:px-4
                  sm:py-3.5
                "
              >

                <div
                  className="
                    flex
                    flex-col
                    gap-3
                    sm:flex-row
                    sm:items-center
                    sm:justify-between
                  "
                >

                  <div
                    className="
                      flex
                      min-w-0
                      items-center
                      gap-2
                      text-xs
                      font-medium
                      text-[var(--text-soft)]
                    "
                  >

                    <span
                      className="
                        h-2
                        w-2
                        shrink-0
                        rounded-full
                        bg-[var(--warning)]
                        shadow-[0_0_8px_var(--warning)]
                      "
                    />

                    <span>
                      Ada perubahan yang belum disimpan.
                    </span>

                  </div>


                  <QuickAction

                    label={isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                    icon={Save}
                    variant="primary"
                    size="sm"
                    loading={isSaving}
                    disabled={
                      savingGroupKey !== null &&
                      savingGroupKey !==
                        group.key
                    }
                    onClick={() =>
                      void onSaveGroup(
                        group.key,
                      )
                    }
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </GlassCard>
    </div>
  );
}


/* =====================================================
   COMPANY APPROVAL ITEMS

   Yang dihitung sebagai capability approval:

   - Level 2 tanpa child
   - Level 3 feature
   - Level 4+ add-on leaf

   Parent yang mempunyai child tidak dihitung.
===================================================== */

function getCompanyApprovalItems(
  companyTree:
    ReturnType<typeof buildCompanyTree> | null,
): ApprovalMenuItem[] {

  if (
    !companyTree
  ) {

    return [];

  }


  const result: ApprovalMenuItem[] = [];
  companyTree.children.forEach(
    (root) => {
      const descendants = root.children;
      descendants.forEach(
        (item) => {
          const menu = item.menu;
          const menuId = String(menu.id);
          const hasChild =
            descendants.some(
              (candidate) =>
                String(
                  candidate.menu.parent_id ?? "",
                ) === menuId,
            );

          /* =============================================
             LEVEL 2 LEAF
          ============================================= */

          if (
            Number(
              menu.level,
            ) === 2 &&
            !hasChild
          ) {
            result.push(item);
            return;
          }

          /* =============================================
             LEVEL 3 FEATURE
          ============================================= */

          if (
            Number(
              menu.level,
            ) === 3
          ) {
            result.push(item);
            return;
          }

          /* =============================================
             ADD-ON FEATURE LEAF (LEVEL 4 OR DEEPER)
          ============================================= */

          if (
            Number(menu.level) >= 4 &&
            !hasChild
          ) {
            result.push(item);

          }
        },
      );

      /* Standalone Add-on Level 4 is itself a feature. */
      if (
        Number(root.menu.menu.level) === 4 &&
        !root.menu.menu.parent_id &&
        descendants.length === 0
      ) {
        result.push(root.menu);
      }
    },
  );
  return result;
}


/* =====================================================
   BIDANG USAHA APPROVAL ITEMS

   Hanya menu yang benar-benar menjadi capability
   approval yang dihitung.
===================================================== */

function getBidangUsahaApprovalItems(
  menus:
    ApprovalMenuItem[],
): ApprovalMenuItem[] {

  const visibleMenus =
    menus.filter(
      (item) =>
        item.menu.is_active !== false &&
        item.menu.is_visible !== false,
    );


  return visibleMenus
    .filter(
      (item) => {
        const level =
          Number(item.menu.level);
        /* =============================================
           Hanya Level 2 / Level 3
        ============================================= */

        if (
          level !== 2 &&
          level !== 3
        ) {
          return false;
        }

        /* =============================================
           Level 3 = feature
        ============================================= */

        if (
          level === 3
        ) {
          return true;
        }
        /* =============================================
           Level 2 hanya dihitung jika tidak
           mempunyai child.
        ============================================= */

        const menuId = String(item.menu.id);
        const hasChild =
          visibleMenus.some(
            (candidate) =>
              String(
                candidate.menu.parent_id ?? "",
              ) === menuId,
          );
        return !hasChild;
      },
    )
    .sort(
      compareMenuOrder,
    );
}

/* =====================================================
   EFFECTIVE APPROVAL VALUE
===================================================== */

function getEffectiveApprovalValue(
  groupKey: string,
  item:
    {
      menu: {id: string;};
      supportApproval: boolean;
    },

  pendingChanges: Record<string, ApprovalGroupChanges>,
  configMap: Map<string, ApprovalConfig>,

): boolean {

  const menuId =
    String(
      item.menu.id,
    );


  const groupChanges =
    pendingChanges[
      groupKey
    ] ?? {};


  /* ===================================================
     PENDING CHANGE MENANG
  =================================================== */

  if (
    Object.prototype.hasOwnProperty.call(
      groupChanges,
      menuId,
    )
  ) {

    return Boolean(
      groupChanges[
        menuId
      ],
    );

  }


  /* ===================================================
     FALLBACK DATABASE CONFIG
  =================================================== */

  return (
    configMap.get(
      menuId,
    )?.support_approval ===
    true
  );

}


/* =====================================================
   MENU SORT
===================================================== */

function compareMenuOrder(
  a: ApprovalMenuItem,
  b: ApprovalMenuItem,
) {

  const orderDiff =
    (a.menu.order_number ?? 0) -
    (b.menu.order_number ?? 0);


  if (
    orderDiff !== 0
  ) {

    return orderDiff;

  }


  return (
    Number(
      a.menu.level ?? 0,
    ) -
    Number(
      b.menu.level ?? 0,
    )
  );

}
