// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/components/bidang-usaha-menu-grid.tsx
// ==========================================================

"use client";

import {
  useState,
} from "react";

import {
  Briefcase,
  FolderTree,
} from "lucide-react";

import {
  getIcon,
} from "@/constants/icons";

import IconAction from "@/components/ui/buttons/IconAction";
import IconWrapper from "@/components/ui/common/IconWrapper";

import MenuSelector from "./menu-selector";
import ApprovalConfigEmpty from "./approval-config-empty";

import type {
  ApprovalConfig,
  ApprovalGroupChanges,
  ApprovalMenuItem,
} from "../types/approval-config.types";


/* =====================================================
   TYPES
===================================================== */

interface BidangUsahaTreeNode {

  menu:
    ApprovalMenuItem;

  children:
    ApprovalMenuItem[];

}


/* =====================================================
   PROPS
===================================================== */

interface BidangUsahaMenuGridProps {

  menus:
    ApprovalMenuItem[];

  groupKey:
    string;

  savingMenuId:
    string | null;

  pendingChanges:
    ApprovalGroupChanges;

  configMap:
    Map<string, ApprovalConfig>;

  onToggleMenu: (
    groupKey: string,
    menuId: string,
    enabled: boolean,
  ) => void;

}


/* =====================================================
   COMPONENT
===================================================== */

export default function BidangUsahaMenuGrid({

  menus,

  groupKey,

  savingMenuId,

  pendingChanges,

  configMap,

  onToggleMenu,

}: BidangUsahaMenuGridProps) {

  const tree =
    buildBidangUsahaTree(
      menus,
    );


  /* ===================================================
     EMPTY
  =================================================== */

  if (
    tree.length === 0
  ) {

    return (

      <ApprovalConfigEmpty

        icon={
          <Briefcase
            size={22}
          />
        }

        title="Belum ada menu bidang usaha"

        message="
          Belum terdapat menu yang dapat
          dikonfigurasi untuk bidang usaha ini.
        "

      />

    );

  }


  /* ===================================================
     RENDER
     
     Struktur visual disamakan dengan Company:
     
     Parent
       ├── Feature
       ├── Feature
       └── Parent
            ├── Feature
            └── Feature

     Parent:
       depth * 30px

     Child:
       MenuSelector
       depth * 28px + 24px

     Grandchild:
       MenuSelector
       depth * 28px + 24px

     Tidak ada nested card.
  =================================================== */

  return (

    <div
      className="
        w-full
      "
    >

      {tree.map(
        (
          node,
          index,
        ) => (

          <BidangUsahaTreeRows

            key={
              String(
                node.menu.menu.id,
              )
            }

            node={
              node
            }

            number={
              index + 1
            }

            groupKey={
              groupKey
            }

            savingMenuId={
              savingMenuId
            }

            pendingChanges={
              pendingChanges
            }

            configMap={
              configMap
            }

            onToggleMenu={
              onToggleMenu
            }

          />

        ),
      )}

    </div>

  );

}


/* =====================================================
   TREE ROOT
===================================================== */

interface BidangUsahaTreeRowsProps {

  node:
    BidangUsahaTreeNode;

  number:
    number;

  groupKey:
    string;

  savingMenuId:
    string | null;

  pendingChanges:
    ApprovalGroupChanges;

  configMap:
    Map<string, ApprovalConfig>;

  onToggleMenu: (
    groupKey: string,
    menuId: string,
    enabled: boolean,
  ) => void;

}


function BidangUsahaTreeRows({

  node,

  number,

  groupKey,

  savingMenuId,

  pendingChanges,

  configMap,

  onToggleMenu,

}: BidangUsahaTreeRowsProps) {

  const [
    openMenus,
    setOpenMenus,
  ] = useState<Record<string, boolean>>({});


  const toggleMenu =
    (
      menuId: string,
    ) => {

      setOpenMenus(
        (prev) => ({

          ...prev,

          [menuId]:
            !prev[menuId],

        }),
      );

    };


  return (

    <BidangUsahaTreeRow

      item={
        node.menu
      }

      children={
        node.children
      }

      allMenus={
        node.children
      }

      number={
        number
      }

      depth={
        0
      }

      openMenus={
        openMenus
      }

      groupKey={
        groupKey
      }

      savingMenuId={
        savingMenuId
      }

      pendingChanges={
        pendingChanges
      }

      configMap={
        configMap
      }

      onToggleOpen={
        toggleMenu
      }

      onToggleMenu={
        onToggleMenu
      }

    />

  );

}


/* =====================================================
   TREE ROW PROPS
===================================================== */

interface BidangUsahaTreeRowProps {

  item:
    ApprovalMenuItem;

  children:
    ApprovalMenuItem[];

  allMenus:
    ApprovalMenuItem[];

  number:
    number;

  depth:
    number;

  openMenus:
    Record<string, boolean>;

  groupKey:
    string;

  savingMenuId:
    string | null;

  pendingChanges:
    ApprovalGroupChanges;

  configMap:
    Map<string, ApprovalConfig>;

  onToggleOpen: (
    menuId: string,
  ) => void;

  onToggleMenu: (
    groupKey: string,
    menuId: string,
    enabled: boolean,
  ) => void;

}


/* =====================================================
   TREE ROW
===================================================== */

function BidangUsahaTreeRow({

  item,

  children,

  allMenus,

  number,

  depth,

  openMenus,

  groupKey,

  savingMenuId,

  pendingChanges,

  configMap,

  onToggleOpen,

  onToggleMenu,

}: BidangUsahaTreeRowProps) {

  const menu =
    item.menu;


  const menuId =
    String(
      menu.id,
    );


  /* ===================================================
     DIRECT CHILDREN
  =================================================== */

  const directChildren =
    getDirectChildren(
      allMenus,
      menuId,
    );


  const resolvedChildren =
    directChildren.length > 0
      ? directChildren
      : children;


  const hasChildren =
    resolvedChildren.length > 0;


  const isOpen =
    Boolean(
      openMenus[
        menuId
      ],
    );


  /* ===================================================
     LEAF / FEATURE
     
     Sama seperti Company:
     
     Feature langsung menggunakan MenuSelector.

     Tidak ada:
       - chevron placeholder
       - wrapper tambahan
       - padding tambahan manual
       - hierarchy guide tambahan

     Indent dikontrol oleh MenuSelector.
  =================================================== */

  if (
    !hasChildren
  ) {

    return (

      <div
        className="
          relative
          w-full
        "
      >

        <MenuSelector

          item={
            getDraftMenuItem(
              item,
              pendingChanges,
              configMap,
            )
          }

          index={
            number - 1
          }

          depth={
            depth
          }

          indentOffset={
            42
          }

          disabled={
            savingMenuId ===
            menuId
          }

          onToggle={(
            selectedMenuId,
            enabled,
          ) =>
            onToggleMenu(
              groupKey,
              selectedMenuId,
              enabled,
            )
          }

        />

      </div>

    );

  }


  /* ===================================================
     PARENT ICON
  =================================================== */

  const MenuIcon =
    getIcon(
      menu.icon,
    ) ?? FolderTree;


  /* ===================================================
     PARENT
     
     Struktur visual dibuat sama dengan
     CompanyMenuTree.
  =================================================== */

  return (

    <div
      className="
        relative
        w-full
      "
    >

      {/* =================================================
          PARENT ROW
      ================================================= */}

      <div
        role="button"

        tabIndex={0}

        aria-expanded={
          isOpen
        }

        aria-label={
          `${isOpen ? "Tutup" : "Buka"} ${menu.label}`
        }

        onClick={() =>
          onToggleOpen(
            menuId,
          )
        }

        onKeyDown={(
          event,
        ) => {

          if (
            event.key === "Enter" ||
            event.key === " "
          ) {

            event.preventDefault();

            onToggleOpen(
              menuId,
            );

          }

        }}

        className="
          group
          flex
          min-h-14
          w-full
          cursor-pointer
          items-center
          gap-2.5
          border-b
          border-[var(--border-soft)]/70
          py-2
          pr-1
          text-left
          transition-colors
          hover:bg-[var(--surface-soft)]/70
          focus:outline-none
          focus-visible:bg-[var(--surface-soft)]
          focus-visible:ring-1
          focus-visible:ring-inset
          focus-visible:ring-[var(--primary)]
        "

        style={{
          paddingLeft:
            `${depth * 42}px`,
        }}

      >

        {/* =================================================
            CHEVRON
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
              ? "Tutup submenu"
              : "Buka submenu"
          }

          onClick={(
            event,
          ) => {

            event.stopPropagation();

            onToggleOpen(
              menuId,
            );

          }}

        />


        {/* =================================================
            NUMBER
        ================================================= */}

        <span
          className="
            w-6
            shrink-0
            text-right
            font-mono
            text-[11px]
            font-bold
            tabular-nums
            text-[var(--text-muted)]
            transition-colors
            group-hover:text-[var(--primary)]
          "
        >
          {number}.
        </span>


        {/* =================================================
            ICON
        ================================================= */}

        <IconWrapper

          icon={
            MenuIcon
          }

          variant="primary"

          size={15}

          className="
            h-7
            w-7
            shrink-0
            rounded-lg
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
          "

        />


        {/* =================================================
            INFO
        ================================================= */}

        <div
          className="
            min-w-0
            flex-1
          "
        >

          <div
            className="
              truncate
              text-base
              font-semibold
              leading-4
              text-[var(--fg)]
            "
          >
            {menu.label}
          </div>


          {menu.description && (

            <div
              className="
                mt-0.5
                truncate
                text-[10px]
                leading-3.5
                text-[var(--text-soft)]
              "
            >
              {menu.description}
            </div>

          )}

        </div>


        {/* =================================================
            MENU KEY
        ================================================= */}

        {menu.key && (

          <span
            className="
              hidden
              shrink-0
              font-mono
              text-[9px]
              text-[var(--text-muted)]
              lg:inline-flex
            "
          >
            {menu.key}
          </span>

        )}


        {/* =================================================
            CHILD COUNT
        ================================================= */}

        <span
          className="
            hidden
            shrink-0
            text-[10px]
            text-[var(--text-muted)]
            sm:inline-flex
          "
        >
          {resolvedChildren.length}
        </span>

      </div>


      {/* =================================================
          CHILDREN
          
          Setiap level bertambah satu depth.

          Parent:
            depth 0

          Child:
            depth 1
            padding = 28 + 24 = 52px

          Grandchild:
            depth 2
            padding = 56 + 24 = 80px

          Ini mengikuti pola Company.
      ================================================= */}

      {isOpen && (

        <div
          className="
            relative
            w-full
          "
        >

          {resolvedChildren.map(
            (
              child,
              index,
            ) => (

              <BidangUsahaTreeRow

                key={
                  String(
                    child.menu.id,
                  )
                }

                item={
                  child
                }

                children={
                  getDirectChildren(
                    allMenus,
                    String(
                      child.menu.id,
                    ),
                  )
                }

                allMenus={
                  allMenus
                }

                number={
                  index + 1
                }

                depth={
                  depth + 1
                }

                openMenus={
                  openMenus
                }

                groupKey={
                  groupKey
                }

                savingMenuId={
                  savingMenuId
                }

                pendingChanges={
                  pendingChanges
                }

                configMap={
                  configMap
                }

                onToggleOpen={
                  onToggleOpen
                }

                onToggleMenu={
                  onToggleMenu
                }

              />

            ),
          )}

        </div>

      )}

    </div>

  );

}


/* =====================================================
   BUILD BIDANG USAHA TREE

   Struktur:

   Level 2
     ├── Feature
     ├── Feature
     └── Level 3
           ├── Feature
           └── Feature

   Hubungan parent-child HANYA berdasarkan
   parent_id.

   Level hanya informasi metadata.
===================================================== */

function buildBidangUsahaTree(
  menus:
    ApprovalMenuItem[],
): BidangUsahaTreeNode[] {

  const activeMenus =
    menus.filter(
      (item) =>
        item.menu.is_active !== false &&
        item.menu.is_visible !== false,
    );


  /* ===================================================
     MENU MAP
  =================================================== */

  const menuMap =
    new Map<
      string,
      ApprovalMenuItem
    >();


  activeMenus.forEach(
    (item) => {

      menuMap.set(
        String(
          item.menu.id,
        ),
        item,
      );

    },
  );


  /* ===================================================
     ROOT
  =================================================== */

  const roots =
    activeMenus
      .filter(
        (item) =>
          Number(
            item.menu.level,
          ) === 2 &&
          !item.menu.parent_id,
      )
      .sort(
        compareMenuOrder,
      );


  /* ===================================================
     CHILDREN MAP
  =================================================== */

  const childrenMap =
    new Map<
      string,
      ApprovalMenuItem[]
    >();


  activeMenus.forEach(
    (item) => {

      if (
        !item.menu.parent_id
      ) {

        return;

      }


      const parentId =
        String(
          item.menu.parent_id,
        );


      const parent =
        menuMap.get(
          parentId,
        );


      if (
        !parent
      ) {

        return;

      }


      const current =
        childrenMap.get(
          parentId,
        ) ?? [];


      current.push(
        item,
      );


      childrenMap.set(
        parentId,
        current,
      );

    },
  );


  /* ===================================================
     SORT CHILDREN
  =================================================== */

  childrenMap.forEach(
    (
      children,
      parentId,
    ) => {

      children.sort(
        compareMenuOrder,
      );


      childrenMap.set(
        parentId,
        children,
      );

    },
  );


  /* ===================================================
     FINAL TREE
  =================================================== */

  return roots.map(
    (root) => ({

      menu:
        root,

      children:
        childrenMap.get(
          String(
            root.menu.id,
          ),
        ) ?? [],

    }),
  );

}


/* =====================================================
   GET DIRECT CHILDREN
===================================================== */

function getDirectChildren(

  menus:
    ApprovalMenuItem[],

  parentId:
    string,

): ApprovalMenuItem[] {

  return menus
    .filter(
      (item) =>
        String(
          item.menu.parent_id ?? "",
        ) ===
        String(
          parentId,
        ),
    )
    .sort(
      compareMenuOrder,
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


/* =====================================================
   DRAFT MENU ITEM
===================================================== */

function getDraftMenuItem(

  item:
    ApprovalMenuItem,

  pendingChanges:
    ApprovalGroupChanges,

  configMap:
    Map<string, ApprovalConfig>,

): ApprovalMenuItem {

  const menuId =
    String(
      item.menu.id,
    );


  const hasDraft =
    Object.prototype.hasOwnProperty.call(
      pendingChanges,
      menuId,
    );


  if (
    !hasDraft
  ) {

    return item;

  }


  const config =
    configMap.get(
      menuId,
    ) ?? item.config;


  return {

    ...item,

    config,

    supportApproval:
      Boolean(
        pendingChanges[
          menuId
        ],
      ),

  };

}