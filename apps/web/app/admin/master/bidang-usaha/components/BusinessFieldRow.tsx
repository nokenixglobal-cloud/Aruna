"use client";

import { createElement } from "react";
import { Briefcase, Pencil, Power, Trash2 } from "lucide-react";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import { getIcon } from "@/constants/icons";
import type { BusinessFieldRowProps } from "../types/business-field.types";

export default function BusinessFieldRow({ item, index, onEdit, onDelete, onToggle }: BusinessFieldRowProps) {
  return (
    <li className="flex items-center gap-2 py-2.5 sm:gap-3">
      <span aria-hidden="true" className="hidden w-6 shrink-0 text-xs tabular-nums text-[var(--text-muted)] sm:block">
        {index + 1}.
      </span>
      <div className="shrink-0">
        <RowActionMenu
          actions={[
            { label: "Edit", icon: <Pencil size={16} />, onClick: () => onEdit(item) },
            {
              label: item.is_active ? "Nonaktifkan" : "Aktifkan",
              icon: <Power size={16} />,
              onClick: () => onToggle(item.id, !item.is_active),
            },
            { label: "Hapus", icon: <Trash2 size={16} />, danger: true, onClick: () => onDelete(item.id) },
          ]}
        />
      </div>
      <span className="hidden size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--primary)] sm:flex">
        {createElement(getIcon(item.icon) ?? Briefcase, { size: 17, "aria-hidden": true })}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="break-words text-sm font-semibold text-[var(--fg)]">{item.nama}</p>
          <span className="break-all font-mono text-xs text-[var(--text-muted)]">{item.kode}</span>
        </div>
        {item.keterangan && <p className="mt-0.5 break-words text-xs text-[var(--text-soft)]">{item.keterangan}</p>}
      </div>
      <StatusPill active={item.is_active} size="xs" className="shrink-0" />
    </li>
  );
}
