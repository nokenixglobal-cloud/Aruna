//=================================================================================
//apps\web\app\admin\konfigurasi\role-permissions\components\RolePermissionTree.tsx
//=================================================================================
"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, FolderTree, Layers3 } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import { getGroupPermissionIds, getGroupStandardPermissionIds } from "../hooks/useRolePermissions";
import RolePermissionNode, { PermissionActions, StandardPermissionSelectAll } from "./RolePermissionNode";
import type { PermissionGroup } from "../types/rolePermissions.types";

type Props = {
  groups: PermissionGroup[];
  assigned: ReadonlySet<number>;
  onChange: (ids: readonly number[], checked: boolean) => void;
  disabled: boolean;
};

export default function RolePermissionTree({ groups, assigned, onChange, disabled }: Props) {
  const [openLevel, setOpenLevel] = useState<number | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openFeature, setOpenFeature] = useState<string | null>(null);
  const levels = new Map<number, PermissionGroup[]>();

  for (const group of groups) {
    const items = levels.get(group.level);
    if (items) items.push(group);
    else levels.set(group.level, [group]);
  }

  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3">
      <legend className="sr-only">Hak akses berdasarkan level menu</legend>
      {[...levels].sort(([first], [second]) => first - second).map(([level, menus]) => {
        const expanded = openLevel === level;
        const ids = new Set(menus.flatMap(getGroupPermissionIds));
        const assignedCount = [...ids].filter((id) => assigned.has(id)).length;

        return (
          <GlassCard key={level} className="p-4 sm:p-5">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => {
                setOpenLevel(expanded ? null : level);
                setOpenMenu(null);
                setOpenFeature(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)] sm:gap-3"
            >
              <span className="flex size-4 shrink-0 items-center text-[var(--text-muted)] sm:size-5">
                {expanded ? <ChevronDown size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
              </span>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)] sm:size-10">
                <Layers3 size={19} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[var(--fg)]">{menus[0].level_name || `Level ${level}`}</span>
                <span className="mt-0.5 block text-xs text-[var(--text-soft)]">{menus.length} menu</span>
              </span>
              <span className="shrink-0 rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--text-soft)]">
                {assignedCount}/{ids.size} hak akses
              </span>
            </button>

            {expanded && (
              <ul className="ml-4 mt-3 divide-y divide-[var(--border-soft)] border-t border-[var(--border-soft)] sm:ml-[5.25rem]">
                {menus.map((menu) => {
                  const menuIds = getGroupPermissionIds(menu);
                  const checkedCount = menuIds.filter((id) => assigned.has(id)).length;
                  const standardMenuIds = getGroupStandardPermissionIds(menu);
                  const standardCheckedCount = standardMenuIds.filter((id) => assigned.has(id)).length;
                  const checked = standardMenuIds.length > 0 && standardCheckedCount === standardMenuIds.length;
                  const menuExpanded = openMenu === menu.parent_key;

                  return (
                    <li key={menu.parent_key} className="py-2">
                      <button
                        type="button"
                        aria-expanded={menuExpanded}
                        onClick={() => {
                          setOpenMenu(menuExpanded ? null : menu.parent_key);
                          setOpenFeature(null);
                        }}
                        className="flex w-full items-center gap-2 rounded-md py-1.5 text-left focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                      >
                        <ChevronRight size={16} aria-hidden="true" className={menuExpanded ? "shrink-0 rotate-90 text-[var(--primary)]" : "shrink-0 text-[var(--text-muted)]"} />
                        <FolderTree size={16} aria-hidden="true" className="shrink-0 text-[var(--primary)]" />
                        <span className="min-w-0 flex-1 break-words text-sm font-medium text-[var(--fg)]">{menu.parent_label}</span>
                        <span className="shrink-0 text-xs tabular-nums text-[var(--text-soft)]">{checkedCount}/{menuIds.length}</span>
                      </button>
                      {menuExpanded && (
                        <div className="ml-2 mt-1 border-l border-[var(--border-soft)] pb-1 pl-3 sm:ml-4 sm:pl-5">
                          {menuIds.length ? (
                            <>
                              <div className="border-b border-[var(--border-soft)] pb-2">
                                <StandardPermissionSelectAll
                                  ids={standardMenuIds}
                                  selectedCount={standardCheckedCount}
                                  checked={checked}
                                  disabled={standardMenuIds.length === 0}
                                  onChange={() => onChange(standardMenuIds, !checked)}
                                />
                              </div>
                              {menu.actions.length > 0 && (
                                <div className="py-2">
                                  <p className="text-xs font-medium text-[var(--text-soft)]">Hak akses langsung pada menu</p>
                                  <div className="mt-2">
                                    <PermissionActions actions={menu.actions} assigned={assigned} onChange={onChange} />
                                  </div>
                                </div>
                              )}
                              <RolePermissionNode
                                nodes={menu.children}
                                assigned={assigned}
                                onChange={onChange}
                                openFeature={openFeature}
                                onToggleFeature={(featureKey) =>
                                  setOpenFeature((current) => current === featureKey ? null : featureKey)
                                }
                              />
                            </>
                          ) : <p className="py-2 text-xs text-[var(--text-soft)]">Menu ini belum memiliki hak akses.</p>}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </GlassCard>
        );
      })}
    </fieldset>
  );
}
