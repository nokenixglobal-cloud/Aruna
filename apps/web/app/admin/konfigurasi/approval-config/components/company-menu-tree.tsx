// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/components/company-menu-tree.tsx
// ==========================================================

"use client";

import {
  Building2,
  ChevronDown,
  ChevronRight,
  FolderTree,
} from "lucide-react";
import IconAction from "@/components/ui/buttons/IconAction";
import {
  getIcon,
} from "@/constants/icons";

import MenuSelector from "./menu-selector";
import ApprovalConfigEmpty from "./approval-config-empty";

import type {
  ApprovalConfig,
  ApprovalMenuItem,
  ApprovalGroupChanges,
} from "../types/approval-config.types";


/* =====================================================
   TYPES
===================================================== */

export interface CompanyTreeNode {

  menu:
    ApprovalMenuItem;

  children:
    ApprovalMenuItem[];

}


/* =====================================================
   PROPS
===================================================== */

interface CompanyMenuTreeProps {

  parents:
    CompanyTreeNode[];

  groupKey:
    string;

  openCompanyMenus:
    Record<string, boolean>;

  savingMenuId:
    string | null;

  pendingChanges:
    ApprovalGroupChanges;

  configMap:
    Map<string, ApprovalConfig>;

  onToggleParent: (
    menuId: string,
  ) => void;

  onToggleMenu: (
    groupKey: string,
    menuId: string,
    enabled: boolean,
  ) => void;

}


/* =====================================================
   COMPONENT
===================================================== */

export default function CompanyMenuTree({

  parents,

  groupKey,

  openCompanyMenus,

  savingMenuId,

  pendingChanges,

  configMap,

  onToggleParent,

  onToggleMenu,

}: CompanyMenuTreeProps) {

  /* ===================================================
     EMPTY
  =================================================== */

  if (
    parents.length === 0
  ) {

    return (

      <ApprovalConfigEmpty

        icon={
          <Building2
            size={22}
          />
        }

        title="Belum ada menu company"

        message="
          Belum terdapat submenu company
          yang dapat dikonfigurasi.
        "

      />

    );

  }


  /* ===================================================
     RENDER
     
     Root Level 1 tidak dirender.
     
     Yang ditampilkan:
     
     Level 2
       ├── Feature
       ├── Feature
       └── Parent
            ├── Feature
            └── Feature
     
     Semakin dalam → semakin ke kanan.
  =================================================== */

  return (

    <div
      className="
        w-full
      "
    >

      {parents.map(
        (
          root,
        ) => {

          const rootId =
            String(
              root.menu.menu.id,
            );


          const children =
            getDirectChildren(
              root.children,
              rootId,
            );


          /* Add-on Level 4 dapat menjadi feature mandiri. */
          if (Number(root.menu.menu.level) === 4) {
            if (children.length > 0) {
              return (
                <CompanyTreeRow
                  key={rootId}
                  item={root.menu}
                  allDescendants={root.children}
                  number={1}
                  depth={0}
                  groupKey={groupKey}
                  openCompanyMenus={openCompanyMenus}
                  savingMenuId={savingMenuId}
                  pendingChanges={pendingChanges}
                  configMap={configMap}
                  onToggleParent={onToggleParent}
                  onToggleMenu={onToggleMenu}
                />
              );
            }

            return (
              <MenuSelector
                key={rootId}
                item={getDraftMenuItem(root.menu, pendingChanges, configMap)}
                index={0}
                depth={0}
                indentOffset={42}
                disabled={savingMenuId === rootId}
                onToggle={(selectedMenuId, enabled) =>
                  onToggleMenu(groupKey, selectedMenuId, enabled)
                }
              />
            );
          }


          if (
            children.length === 0
          ) {

            return null;

          }


          return (

            <div
              key={
                rootId
              }
              className="
                w-full
              "
            >

              {children.map(
                (
                  item,
                  index,
                ) => (

                  <CompanyTreeRow

                    key={
                      String(
                        item.menu.id,
                      )
                    }

                    item={
                      item
                    }

                    allDescendants={
                      root.children
                    }

                    number={
                      index + 1
                    }

                    depth={
                      0
                    }

                    groupKey={
                      groupKey
                    }

                    openCompanyMenus={
                      openCompanyMenus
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

                    onToggleParent={
                      onToggleParent
                    }

                    onToggleMenu={
                      onToggleMenu
                    }

                  />

                ),
              )}

            </div>

          );

        },
      )}

    </div>

  );

}


/* =====================================================
   TREE ROW PROPS
===================================================== */

interface CompanyTreeRowProps {

  item:
    ApprovalMenuItem;

  allDescendants:
    ApprovalMenuItem[];

  number:
    number;

  depth:
    number;

  groupKey:
    string;

  openCompanyMenus:
    Record<string, boolean>;

  savingMenuId:
    string | null;

  pendingChanges:
    ApprovalGroupChanges;

  configMap:
    Map<string, ApprovalConfig>;

  onToggleParent: (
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

function CompanyTreeRow({

  item,

  allDescendants,

  number,

  depth,

  groupKey,

  openCompanyMenus,

  savingMenuId,

  pendingChanges,

  configMap,

  onToggleParent,

  onToggleMenu,

}: CompanyTreeRowProps) {

  const menu =
    item.menu;


  const menuId =
    String(
      menu.id,
    );


  /* ===================================================
     CHILDREN
  =================================================== */

  const children =
    getDirectChildren(
      allDescendants,
      menuId,
    );


  const hasChildren =
    children.length > 0;


  /* ===================================================
     OPEN STATE
  =================================================== */

  const isOpen =
    Boolean(
      openCompanyMenus[
        menuId
      ],
    );


  /* ===================================================
     LEAF
     
     Feature langsung menjadi MenuSelector.
     
     Tidak ada card.
     Tidak ada wrapper tinggi.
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
     RENDER PARENT
     
     Parent juga ROW.
     
     Tidak menggunakan:
       - Card
       - rounded container
       - grid
       - padding besar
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
          onToggleParent(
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

            onToggleParent(
              menuId,
            );

          }

        }}

        className="
          group
          flex
          min-h-11
          w-full
          cursor-pointer
          items-center
          gap-2.5
          border-[var(--border-soft)]/70
          py-1.5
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

            onToggleParent(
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
            group-hover:text-[var(--primary)]
          "
        >
          {number}.
        </span>


        {/* =================================================
            ICON
        ================================================= */}

        <span
          className="
            flex
            h-7
            w-7
            shrink-0
            items-center
            justify-center
            rounded-lg
            bg-[var(--surface-soft)]
            text-[var(--primary)]
          "
        >

          <MenuIcon
            size={15}
            strokeWidth={1.9}
          />

        </span>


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
              leading-8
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
          {children.length}
        </span>

      </div>


      {/* =================================================
          CHILDREN
          
          depth + 1
          
          Jadi:
          
          depth 0
          └── Menu

          depth 1
              └── Child

          depth 2
                  └── Grandchild
      ================================================= */}

      {isOpen && (

        <div
          className="
            relative
            w-full
          "
        >

          {children.map(
            (
              child,
              index,
            ) => (

              <CompanyTreeRow

                key={
                  String(
                    child.menu.id,
                  )
                }

                item={
                  child
                }

                allDescendants={
                  allDescendants
                }

                number={
                  index + 1
                }

                depth={
                  depth + 1
                }

                groupKey={
                  groupKey
                }

                openCompanyMenus={
                  openCompanyMenus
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

                onToggleParent={
                  onToggleParent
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
   GET DIRECT CHILDREN

   Hierarchy 100% berdasarkan parent_id.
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
   BUILD COMPANY TREE

   Root hanya reference.

   Hierarchy ditentukan sepenuhnya oleh parent_id.
===================================================== */

export function buildCompanyTree(
  menus:
    ApprovalMenuItem[],
) {

  /* ===================================================
     ACTIVE / VISIBLE
  =================================================== */

  const visibleMenus =
    menus.filter(
      (item) =>
        item.menu.is_active !== false &&
        item.menu.is_visible !== false,
    );


  /* ===================================================
     ROOTS
     
     1. Level 1 tanpa parent
     2. Shared Level 3 tanpa parent
     3. Add-on Level 4 tanpa parent
  =================================================== */

  const parents =
    visibleMenus
      .filter(
        (item) => {

          const menu =
            item.menu;


          return (

            (
              Number(menu.level) === 1 &&
              !menu.parent_id
            ) ||

            (
              Number(menu.level) === 3 &&
              !menu.parent_id
            ) ||

            (
              Number(menu.level) === 4 &&
              !menu.parent_id
            )

          );

        },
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


  visibleMenus.forEach(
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
     DESCENDANTS
     
     Recursive traversal.
  =================================================== */

  const getDescendants =
    (
      rootId: string,
    ): ApprovalMenuItem[] => {

      const result:
        ApprovalMenuItem[] = [];


      const visited =
        new Set<string>([
          rootId,
        ]);


      const walk =
        (
          parentId: string,
        ) => {

          const children =
            childrenMap.get(
              parentId,
            ) ?? [];


          children.forEach(
            (child) => {

              const childId =
                String(
                  child.menu.id,
                );


              if (
                visited.has(
                  childId,
                )
              ) {

                return;

              }


              visited.add(
                childId,
              );


              result.push(
                child,
              );


              walk(
                childId,
              );

            },
          );

        };


      walk(
        rootId,
      );


      return result;

    };


  /* ===================================================
     FINAL TREE
  =================================================== */

  const children =
    parents.map(
      (parent) => {

        const rootId =
          String(
            parent.menu.id,
          );


        return {

          menu:
            parent,

          children:
            getDescendants(
              rootId,
            ),

        };

      },
    );


  return {

    parents,

    children,

  };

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
