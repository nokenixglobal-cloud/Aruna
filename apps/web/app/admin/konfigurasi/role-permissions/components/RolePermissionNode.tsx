//=================================================================================
//apps\web\app\admin\konfigurasi\role-permissions\components\RolePermissionNode.tsx
//=================================================================================
"use client";

import { ChevronDown, ChevronRight, Folder, ListChecks } from "lucide-react";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import { getPermissionActionLabel, STANDARD_PERMISSION_ACTIONS } from "../../permission-actions";
import PermissionCheckbox from "./PermissionCheckbox";
import type { PermissionFeature } from "../types/rolePermissions.types";

type Props = {
  nodes: PermissionFeature[];
  assigned: ReadonlySet<number>;
  onChange: (ids: readonly number[], checked: boolean) => void;
  openFeature: string | null;
  onToggleFeature: (featureKey: string) => void;
};

export default function RolePermissionNode({
  nodes,
  assigned,
  onChange,
  openFeature,
  onToggleFeature,
}: Props) {
  if (!nodes.length) return null;

  return (
    <div className="divide-y divide-[var(--border-soft)]">
      {nodes.map((node) => {
        const children = node.children ?? [];
        const expandable = node.actions.length > 0 || children.length > 0;
        const expanded = openFeature === node.feature_key;
        const selectedActions = node.actions.filter(({ id }) => assigned.has(id));

        return (
          <div key={node.feature_key} className="min-w-0 py-2">
            <div className="flex min-w-0 items-center gap-2">
              {expandable ? (
                <button
                  type="button"
                  onClick={() => onToggleFeature(node.feature_key)}
                  aria-expanded={expanded}
                  aria-label={expanded ? `Tutup ${node.label}` : `Buka ${node.label}`}
                  className="flex size-7 shrink-0 items-center justify-center rounded-md text-[var(--text-soft)] transition-colors hover:bg-[var(--surface-soft)] hover:text-[var(--fg)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                >
                  {expanded ? <ChevronDown size={17} /> : <ChevronRight size={17} />}
                </button>
              ) : (
                <span className="size-7 shrink-0" aria-hidden="true" />
              )}

              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-soft)] text-[var(--primary)]">
                <Folder size={15} aria-hidden="true" />
              </span>

              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--fg)]" title={node.label}>
                {node.label}
              </span>

              <span className="flex max-w-[55%] shrink-0 flex-wrap justify-end gap-1">
                {selectedActions.map((permission) => (
                  <span
                    key={permission.id}
                    className="rounded-md bg-[var(--brand-primary-soft)] px-2 py-1 text-[10px] font-semibold text-[var(--primary)]"
                  >
                    {getPermissionActionLabel(permission.action)}
                  </span>
                ))}
                {node.actions.length > 0 && (
                  <span className="rounded-md bg-[var(--surface-soft)] px-2 py-1 text-[10px] font-medium tabular-nums text-[var(--text-soft)]">
                    {selectedActions.length}/{node.actions.length}
                  </span>
                )}
              </span>
            </div>

            {expanded && (
              <div className="ml-3 mt-2 border-l border-[var(--border-soft)] pb-1 pl-3 sm:ml-5 sm:pl-5">
                {node.actions.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-soft)]">
                      <ListChecks size={14} aria-hidden="true" />
                      Hak akses pada menu ini
                    </div>
                    <PermissionActions actions={node.actions} assigned={assigned} onChange={onChange} />
                  </div>
                )}
                {children.length > 0 && (
                  <div className={node.actions.length ? "mt-3 border-t border-[var(--border-soft)] pt-2" : ""}>
                    <RolePermissionNode
                      nodes={children}
                      assigned={assigned}
                      onChange={onChange}
                      openFeature={openFeature}
                      onToggleFeature={onToggleFeature}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function PermissionActions({
  actions,
  assigned,
  onChange,
}: {
  actions: PermissionFeature["actions"];
  assigned: ReadonlySet<number>;
  onChange: (ids: readonly number[], checked: boolean) => void;
}) {
  if (!actions.length) return null;

  const actionOrder = new Map<string, number>(
    STANDARD_PERMISSION_ACTIONS.map(({ value }, index) => [value, index]),
  );
  const orderedActions = [...actions].sort((first, second) => {
    const firstOrder = actionOrder.get(first.action) ?? Number.MAX_SAFE_INTEGER;
    const secondOrder = actionOrder.get(second.action) ?? Number.MAX_SAFE_INTEGER;
    return firstOrder - secondOrder || first.action.localeCompare(second.action);
  });

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {orderedActions.map((action) => (
        <PermissionCheckbox
          key={action.id}
          permission={action}
          checked={assigned.has(action.id)}
          onChange={onChange}
        />
      ))}
    </div>
  );
}

export function StandardPermissionSelectAll({
  ids,
  selectedCount,
  checked,
  disabled,
  onChange,
}: {
  ids: readonly number[];
  selectedCount: number;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <CheckboxFilterItem
      label="Pilih semua hak akses standar menu ini"
      description={`${selectedCount} dari ${ids.length} hak akses standar dipilih`}
      checked={checked}
      indeterminate={selectedCount > 0 && !checked}
      disabled={disabled || ids.length === 0}
      onChange={onChange}
      size="sm"
      variant="card"
      fullWidth
    />
  );
}
