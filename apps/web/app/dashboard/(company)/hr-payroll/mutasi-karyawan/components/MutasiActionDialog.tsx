"use client";

import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, CircleAlert } from "lucide-react";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { MutasiDialogKind } from "../types/mutasi";

type Props = {
  open: boolean;
  kind: MutasiDialogKind;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm?: () => void;
};

const icons: Record<MutasiDialogKind, ReactNode> = {
  confirm: <AlertTriangle size={19} />,
  warning: <AlertTriangle size={19} />,
  success: <CheckCircle2 size={19} />,
  error: <CircleAlert size={19} />,
};

export default function MutasiActionDialog({
  open,
  kind,
  title,
  description,
  confirmLabel,
  loading = false,
  onClose,
  onConfirm,
}: Props) {
  const needsDecision = kind === "confirm" || kind === "warning";

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={needsDecision ? "Tinjau informasi ini sebelum melanjutkan." : undefined}
      icon={icons[kind]}
      size="sm"
      role={needsDecision ? "alertdialog" : "dialog"}
      closeOnOverlay={!loading}
      closeOnEsc={!loading}
      footer={(
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {needsDecision && <ActionButton variant="outline" onClick={onClose} disabled={loading} className="w-full sm:w-auto sm:min-w-28">Batal</ActionButton>}
          <ActionButton
            variant={kind === "confirm" ? "primary" : kind === "warning" ? "danger" : "primary"}
            onClick={needsDecision ? onConfirm : onClose}
            loading={loading}
            disabled={loading}
            className="w-full sm:w-auto sm:min-w-32"
          >
            {loading ? "Mengirim..." : confirmLabel || (needsDecision ? "Lanjutkan" : "Mengerti")}
          </ActionButton>
        </div>
      )}
    >
      <p className="text-sm leading-6 text-[var(--text-soft)]">{description}</p>
    </BaseModal>
  );
}
