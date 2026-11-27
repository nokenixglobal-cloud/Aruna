"use client";

import { useState } from "react";
import { ArrowLeft, CheckCircle2, Copy, ExternalLink, FileCheck2, RefreshCw, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";

import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import PageHeader from "@/components/ui/common/PageHeader";
import ApprovalDetail from "@/shared/base-features/approvals-center/components/ApprovalDetail";
import type { ApprovalRequestDetail } from "@/shared/base-features/approvals-center/types/approval.types";
import { getApprovalRequest, processApproval } from "@/shared/base-features/approvals-center/services/approval-engine.api";
import ManpowerDetail from "./domains/ManpowerDetail";
import MutasiDetail from "./domains/MutasiDetail";

type Props = {
  initialRequest: ApprovalRequestDetail;
};

type Decision = "APPROVE" | "REJECT";

export default function EngineApprovalDetailPage({ initialRequest }: Props) {
  const router = useRouter();
  const [request, setRequest] = useState(initialRequest);
  const [note, setNote] = useState("");
  const [processing, setProcessing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmation, setConfirmation] = useState<Decision | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [result, setResult] = useState<{ title: string; message: string; completed: boolean; link?: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const isManpower = ["company_manpower", "manpower"].includes(request.entity_type);
  const isMutasi = request.entity_type === "company_mutasi";
  const requestType = request.menu_label || "Pengajuan";

  const refresh = async () => {
    setRefreshing(true);
    setFeedback(null);
    try {
      setRequest(await getApprovalRequest(request.id));
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Detail approval gagal dimuat ulang.");
    } finally {
      setRefreshing(false);
    }
  };

  const submitDecision = async () => {
    if (!confirmation) return;
    if (confirmation === "REJECT" && !note.trim()) {
      setConfirmation(null);
      setFeedback("Catatan wajib diisi jika pengajuan ditolak.");
      return;
    }

    setProcessing(true);
    setFeedback(null);
    try {
      const action = confirmation;
      const response = await processApproval({
        request_id: request.id,
        action,
        note: note.trim() || null,
      });
      if (!response.completed) {
        setRequest(await getApprovalRequest(request.id));
      }
      setNote("");
      setConfirmation(null);

      const completed = response.completed;
      const approved = action === "APPROVE";
      const passwordNotification = response.password_setup_notification;
      setResult({
        title: passwordNotification?.developmentLink
          ? "Pengajuan disetujui · Tautan development"
          : completed
          ? approved ? "Pengajuan disetujui" : "Pengajuan ditolak"
          : approved ? "Tahap approval disetujui" : "Tahap approval ditolak",
        message: passwordNotification?.developmentLink
          ? "Email belum dikonfigurasi. Buka atau salin tautan ini untuk menyiapkan password akun karyawan."
          : passwordNotification?.sent
            ? "Pengajuan disetujui dan tautan penyiapan password telah dikirim ke email karyawan."
          : passwordNotification?.error || response.message || (completed
          ? approved ? "Pengajuan selesai diproses." : "Pengajuan telah ditolak."
          : "Keputusan tersimpan dan diteruskan ke tahap berikutnya."),
        completed,
        link: passwordNotification?.developmentLink,
      });
    } catch (error) {
      setConfirmation(null);
      setFeedback(error instanceof Error ? error.message : "Keputusan approval gagal diproses.");
    } finally {
      setProcessing(false);
    }
  };

  const closeResult = () => {
    const completed = result?.completed;
    setResult(null);
    setCopied(false);
    if (completed) router.push("/dashboard/approvals-center/workflow");
  };

  const copySetupLink = async () => {
    if (!result?.link) return;
    try {
      await navigator.clipboard.writeText(result.link);
      setCopied(true);
    } catch {
      setFeedback("Tautan tidak dapat disalin. Silakan salin secara manual.");
    }
  };

  return (
    <div className="space-y-5 pb-28">
      <PageHeader
        title="Detail Approval"
        subtitle={`${request.request_title || requestType} · Tinjau rincian dan alur persetujuannya sebelum mengambil keputusan.`}
        badge="Detail Approval"
        icon={FileCheck2}
        gradient
        actions={
          <div className="flex items-center gap-2">
            <ActionButton variant="secondary" icon={RefreshCw} loading={refreshing} onClick={() => void refresh()}>
              Muat ulang
            </ActionButton>
            <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/dashboard/approvals-center/workflow")}>
              Kembali ke daftar
            </ActionButton>
          </div>
        }
      />

      {feedback && (
        <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600">
          {feedback}
        </div>
      )}

      <ApprovalDetail
        request={request}
        actionNote={note}
        onActionNoteChange={setNote}
        processing={processing}
        onApprove={() => setConfirmation("APPROVE")}
        onReject={() => setConfirmation("REJECT")}
      >
        {isManpower && (
          <ManpowerDetail
            entityId={request.entity_id}
            initialData={request.business_data as Record<string, any> | null | undefined}
          />
        )}
        {isMutasi && (
          <MutasiDetail
            entityId={request.entity_id}
            initialData={request.business_data as Record<string, any> | null | undefined}
          />
        )}
      </ApprovalDetail>

      <BaseModal
        open={Boolean(confirmation)}
        onClose={() => !processing && setConfirmation(null)}
        title={confirmation === "APPROVE" ? "Setujui pengajuan ini?" : "Tolak pengajuan ini?"}
        subtitle={request.request_title || requestType}
        icon={confirmation === "APPROVE" ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
        size="sm"
        closeOnOverlay={!processing}
        closeOnEsc={!processing}
        footer={
          <div className="flex w-full gap-2">
            <ActionButton variant="secondary" className="flex-1 justify-center" disabled={processing} onClick={() => setConfirmation(null)}>
              Batal
            </ActionButton>
            <ActionButton
              variant={confirmation === "APPROVE" ? "primary" : "danger"}
              className="flex-1 justify-center"
              loading={processing}
              onClick={() => void submitDecision()}
            >
              {confirmation === "APPROVE" ? "Ya, Setujui" : "Ya, Tolak"}
            </ActionButton>
          </div>
        }
      >
        <div className="px-5 pb-5 pt-4 text-sm leading-6 text-[var(--text-muted)]">
          {confirmation === "APPROVE"
            ? "Pastikan data pengajuan sudah ditinjau. Persetujuan akan menjalankan proses untuk modul terkait."
            : "Pengajuan akan ditolak. Pastikan catatan penolakan sudah diisi pada bagian keputusan."}
        </div>
      </BaseModal>

      <BaseModal
        open={Boolean(result)}
        onClose={closeResult}
        title={result?.title}
        subtitle={result?.message}
        icon={<CheckCircle2 size={18} />}
        size="sm"
        footer={
          <div className="flex justify-end">
            <ActionButton variant="primary" onClick={closeResult}>Mengerti</ActionButton>
          </div>
        }
      >
        <div className="space-y-4 px-5 pb-5 pt-4 text-sm text-[var(--text-muted)]">
          <p>{result?.completed
            ? "Status pengajuan sudah diperbarui. Anda akan kembali ke daftar approval."
            : "Pengajuan masih berjalan dan dapat dilihat kembali di daftar workflow."}</p>
          {result?.link && (
            <div className="space-y-3">
              <div className="break-all rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 text-xs text-[var(--fg)]">
                {result.link}
              </div>
              <div className="flex flex-wrap gap-2">
                <a href={result.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-3 py-2 text-xs font-semibold text-white">
                  Buka tautan set password <ExternalLink size={14} />
                </a>
                <button type="button" onClick={() => void copySetupLink()} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] px-3 py-2 text-xs font-semibold text-[var(--fg)]">
                  <Copy size={14} /> {copied ? "Tersalin" : "Salin tautan"}
                </button>
              </div>
            </div>
          )}
        </div>
      </BaseModal>
    </div>
  );
}
