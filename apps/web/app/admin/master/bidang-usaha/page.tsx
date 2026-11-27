"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Briefcase, CheckCircle2, CircleOff, Plus } from "lucide-react";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";
import BusinessFieldForm from "./components/BusinessFieldForm";
import BusinessFieldList from "./components/BusinessFieldList";
import useBusinessFields from "./hooks/useBusinessFields";

type PendingAction =
  | { type: "save" }
  | { type: "delete"; id: string }
  | { type: "toggle"; id: string; active: boolean };

export default function BusinessFieldPage() {
  const router = useRouter();
  const fields = useBusinessFields();
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [processing, setProcessing] = useState(false);
  const [actionError, setActionError] = useState("");
  const processingRef = useRef(false);
  const activeCount = fields.items.filter((item) => item.is_active).length;
  const target = pending && pending.type !== "save"
    ? fields.items.find((item) => item.id === pending.id)
    : undefined;
  const targetName = target?.nama ?? "bidang usaha ini";
  const actionTitle = pending?.type === "delete"
    ? "Hapus Bidang Usaha"
    : pending?.type === "toggle"
      ? pending.active ? "Aktifkan Bidang Usaha" : "Nonaktifkan Bidang Usaha"
      : "Simpan Bidang Usaha";
  const actionDescription = pending?.type === "delete"
    ? `Hapus ${targetName} dari daftar master?`
    : pending?.type === "toggle"
      ? `${pending.active ? "Aktifkan" : "Nonaktifkan"} ${targetName}?`
      : `Simpan data “${fields.form.nama.trim()}” ke master Bidang Usaha?`;

  function requestAction(action: PendingAction) {
    setActionError("");
    setPending(action);
  }

  function closeConfirmation() {
    if (!processingRef.current) setPending(null);
  }

  async function confirmAction() {
    if (!pending || processingRef.current) return;

    processingRef.current = true;
    setProcessing(true);
    setActionError("");

    try {
      if (pending.type === "save") await fields.submit();
      if (pending.type === "delete") await fields.remove(pending.id);
      if (pending.type === "toggle") await fields.toggle(pending.id, pending.active);
      setPending(null);
    } catch {
      setActionError("Perubahan gagal diproses. Silakan coba lagi.");
    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  }

  return (
    <div className="space-y-6 px-2 pb-24">
      <PageHeader
        title="Bidang Usaha"
        subtitle="Kelola daftar bidang usaha yang digunakan dalam konfigurasi sistem."
        icon={Briefcase}
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/admin/master")}>
            Kembali
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard icon={<Briefcase size={21} />} title="Total Bidang Usaha" value={fields.items.length} description="Semua bidang usaha terdaftar" />
        <SummaryCard icon={<CheckCircle2 size={21} />} title="Aktif" value={activeCount} description="Bidang usaha yang aktif" tone="success" />
        <SummaryCard icon={<CircleOff size={21} />} title="Nonaktif" value={fields.items.length - activeCount} description="Bidang usaha yang dinonaktifkan" />
      </div>

      <BusinessFieldList
        items={fields.items}
        loading={fields.loading}
        onEdit={fields.openEdit}
        onDelete={(id) => requestAction({ type: "delete", id })}
        onToggle={(id, active) => requestAction({ type: "toggle", id, active })}
      />

      <StickyActionCard
        icon={<Briefcase size={18} />}
        title="Master Bidang Usaha"
        description="Tambahkan bidang usaha agar tersedia untuk konfigurasi sistem."
        action={
          <ActionButton icon={Plus} disabled={fields.loading || processing} onClick={fields.openCreate}>
            Bidang Usaha
          </ActionButton>
        }
      />

      {fields.openForm && pending?.type !== "save" && (
        <BusinessFieldForm
          form={fields.form}
          editing={Boolean(fields.editData)}
          loading={processing}
          onChange={fields.updateField}
          onSubmit={() => requestAction({ type: "save" })}
          onCancel={fields.closeForm}
        />
      )}

      <BaseModal
        open={pending !== null}
        onClose={closeConfirmation}
        closeOnEsc={!processing}
        closeOnOverlay={!processing}
        role="alertdialog"
        title={actionTitle}
        size="sm"
        footer={
          <>
            <ActionButton variant="outline" disabled={processing} onClick={closeConfirmation}>Batal</ActionButton>
            <ActionButton
              variant={pending?.type === "delete" ? "danger" : "primary"}
              loading={processing}
              disabled={processing || pending === null}
              onClick={confirmAction}
            >
              {pending?.type === "delete" ? "Hapus" : pending?.type === "toggle" ? "Konfirmasi" : "Simpan"}
            </ActionButton>
          </>
        }
      >
        <p className="text-sm text-[var(--text-soft)]">{actionDescription}</p>
        {actionError && <p role="alert" className="mt-3 text-sm text-[var(--danger)]">{actionError}</p>}
      </BaseModal>
    </div>
  );
}
