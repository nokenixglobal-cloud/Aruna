//=================================================================================
//apps\web\app\admin\konfigurasi\role-permissions\components\PermissionCheckbox.tsx
//=================================================================================
"use client";

import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import { getPermissionActionLabel, STANDARD_PERMISSION_ACTIONS } from "../../permission-actions";
import type { PermissionActionItem } from "../types/rolePermissions.types";

type Props = {
  permission: PermissionActionItem;
  checked: boolean;
  onChange: (ids: readonly number[], checked: boolean) => void;
};

export default function PermissionCheckbox({ permission, checked, onChange }: Props) {
  const definition = STANDARD_PERMISSION_ACTIONS.find(({ value }) => value === permission.action);
  const legacy = permission.action === "manage";

  return (
    <CheckboxFilterItem
      label={getPermissionActionLabel(permission.action)}
      description={definition?.description ?? "Izin lama dengan cakupan penuh. Tinjau sebelum mencabut akses ini."}
      checked={checked}
      onChange={(next) => onChange([permission.id], next)}
      disabled={(legacy || !permission.is_active) && !checked}
      badge={legacy
        ? { label: "Izin lama", tone: "warning" }
        : !permission.is_active
          ? { label: "Nonaktif", tone: "neutral" }
          : undefined}
      size="sm"
      variant="card"
      fullWidth
    />
  );
}
