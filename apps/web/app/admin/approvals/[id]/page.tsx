//==========================================
//apps\web\app\admin\approvals\[id]\page.tsx
//==========================================
"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import ApprovalDetail from "@/shared/base-features/approvals-center/legacy/components/ApprovalDetail";
import CompanySetupApprovalDetail from "./components/CompanySetupApprovalDetail";
import TenantOnboardingApprovalDetail from "./components/TenantOnboardingApprovalDetail";
import { useAdminApprovalDetail } from "./hooks/useAdminApprovalDetail";

export default function AdminApprovalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const { record, loading, error, approve, reject } = useAdminApprovalDetail(id);
  const [decision, setDecision] = useState<"approve" | "reject" | null>(null);
  const [reason, setReason] = useState("");

  const goBack = () => {
    if (record?.kind === "tenant" || record?.kind === "company" || record?.kind === "company_verification") {
      router.push("/admin/approvals");
      return;
    }
    router.back();
  };

  const handleApprove = () => setDecision("approve");

  const handleReject = () => {
    setReason("");
    setDecision("reject");
  };

  const submitDecision = async () => {
    if (!decision) return;
    const completed = decision === "approve" ? await approve() : await reject(reason);
    if (completed) {
      setDecision(null);
      router.push("/admin/approvals");
    }
  };

  if (record?.kind === "tenant") {
    return (
      <>
        <TenantOnboardingApprovalDetail application={record.application} loading={loading} error={error} onBack={goBack} onApprove={handleApprove} onReject={handleReject} />
        <DecisionModal decision={decision} reason={reason} setReason={setReason} loading={loading} onClose={() => setDecision(null)} onConfirm={() => void submitDecision()} title={decision === "approve"
          ? record.application.status === "WAITING_VERIFICATION" ? "Setujui verifikasi dokumen tenant?" : "Setujui aktivasi tenant?"
          : record.application.status === "WAITING_VERIFICATION" ? "Minta perbaikan dokumen tenant?" : "Tolak pengajuan tenant?"} subtitle={decision === "approve"
          ? record.application.status === "WAITING_VERIFICATION" ? "Pemohon akan diarahkan ke pembayaran. Tenant belum dibuat pada tahap ini." : "Tenant dan akses Dashboard Standar akan dibuat setelah persetujuan ini."
          : "Tuliskan alasan yang jelas agar pemohon mengetahui data yang harus diperbaiki."} />
      </>
    );
  }

  if (record?.kind === "company" || record?.kind === "company_verification") {
    return (
      <>
        <CompanySetupApprovalDetail detail={record.detail} mode={record.kind === "company_verification" ? "verification" : "activation"} loading={loading} error={error} onBack={goBack} onApprove={handleApprove} onReject={handleReject} />
        <DecisionModal decision={decision} reason={reason} setReason={setReason} loading={loading} onClose={() => setDecision(null)} onConfirm={() => void submitDecision()} title={decision === "approve" ? (record.kind === "company_verification" ? "Setujui verifikasi dokumen?" : "Setujui aktivasi Company?") : record.kind === "company_verification" ? "Minta perbaikan verifikasi?" : "Tolak pengajuan Company?"} />
      </>
    );
  }

  if (record?.kind === "other") {
    return (
      <>
      <div className="space-y-6">
        {error && <div role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-500">{error}</div>}
        <ApprovalDetail
          detail={record.detail}
          scope="system"
          loading={loading}
          onApprove={handleApprove}
          onReject={handleReject}
          onBack={goBack}
        />
      </div>
      <DecisionModal decision={decision} reason={reason} setReason={setReason} loading={loading} onClose={() => setDecision(null)} onConfirm={() => void submitDecision()} title={decision === "approve" ? "Setujui pengajuan?" : "Tolak pengajuan?"} />
      </>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-500">{error}</div>
        <ActionButton variant="secondary" onClick={() => router.push("/admin/approvals")}>
          <ArrowLeft size={16} className="mr-1.5" />
          Kembali ke daftar
        </ActionButton>
      </div>
    );
  }

  return (
    <div className="relative animate-pulse space-y-6 overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--surface)] px-6 py-10">
      <div className="h-28 rounded-3xl bg-[var(--surface-soft)]" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="h-24 rounded-2xl bg-[var(--surface-soft)]" />
        <div className="h-24 rounded-2xl bg-[var(--surface-soft)]" />
        <div className="h-24 rounded-2xl bg-[var(--surface-soft)]" />
      </div>
      <div className="h-64 rounded-3xl bg-[var(--surface-soft)]" />
    </div>
  );
}

function DecisionModal({ decision, reason, setReason, loading, onClose, onConfirm, title, subtitle }: {
  decision: "approve" | "reject" | null;
  reason: string;
  setReason: (value: string) => void;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  subtitle?: string;
}) {
  return <BaseModal open={Boolean(decision)} onClose={() => !loading && onClose()} title={title} subtitle={subtitle || (decision === "approve" ? "Pastikan seluruh data dan dokumen telah diperiksa sebelum menyetujui." : "Alasan ini akan ditampilkan kepada pemohon agar pengajuan dapat diperbaiki.")} icon={<CheckCircle2 size={19} />} footer={<div className="flex justify-end gap-2"><ActionButton variant="outline" disabled={loading} onClick={onClose}>Batal</ActionButton><ActionButton variant={decision === "reject" ? "danger" : "primary"} loading={loading} disabled={loading || (decision === "reject" && !reason.trim())} onClick={onConfirm}>{decision === "approve" ? "Setujui" : "Kirim alasan"}</ActionButton></div>}>
    {decision === "reject" ? <textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={4} autoFocus placeholder="Tuliskan alasan penolakan atau data yang harus diperbaiki…" className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] p-3 text-sm text-[var(--fg)] outline-none focus:border-[var(--brand-primary)]" /> : <p className="text-sm leading-6 text-[var(--text-soft)]">Persetujuan akan melanjutkan pengajuan ke tahap berikutnya sesuai jenis prosesnya.</p>}
  </BaseModal>;
}
