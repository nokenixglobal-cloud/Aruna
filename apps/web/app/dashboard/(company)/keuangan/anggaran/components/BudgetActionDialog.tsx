"use client";

import { AlertTriangle, CheckCircle2, CircleAlert } from "lucide-react";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

export type BudgetDialogKind = "confirm" | "warning" | "success" | "error";

type Props = {
  open: boolean;
  kind: BudgetDialogKind;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm?: () => void;
};

export default function BudgetActionDialog({
  open,
  kind,
  title,
  description,
  confirmLabel,
  loading = false,
  onClose,
  onConfirm,
}: Props) {
  const decision = kind === "confirm" || (kind === "warning" && Boolean(confirmLabel));
  const icon = kind === "success"
    ? <CheckCircle2 size={19} />
    : kind === "error"
      ? <CircleAlert size={19} />
      : <AlertTriangle size={19} />;

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={decision ? "Periksa kembali sebelum melanjutkan." : undefined}
      icon={icon}
      size="sm"
      role={decision ? "alertdialog" : "dialog"}
      closeOnOverlay={!loading}
      closeOnEsc={!loading}
      footer={(
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {decision && <ActionButton variant="outline" onClick={onClose} disabled={loading} className="w-full sm:w-auto sm:min-w-28">Batal</ActionButton>}
          <ActionButton
            variant={kind === "warning" ? "danger" : "primary"}
            onClick={decision ? onConfirm : onClose}
            loading={loading}
            disabled={loading}
            className="w-full sm:w-auto sm:min-w-32"
          >
            {loading ? "Memproses…" : confirmLabel || (decision ? "Lanjutkan" : "Mengerti")}
          </ActionButton>
        </div>
      )}
    >
      <p className="text-sm leading-6 text-[var(--text-soft)]">{description}</p>
    </BaseModal>
  );
}
