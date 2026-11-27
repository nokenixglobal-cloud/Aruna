//============================================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\ApprovalDecision.tsx
//============================================================================

"use client";

import { useState } from "react";
import { CheckCircle2, Copy, ExternalLink, MailWarning, XCircle } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

import type { Approval } from "../../types/approval.types";

const API = process.env.NEXT_PUBLIC_API_URL;

type Props = {
  approval: Approval;
  onFinished?: () => void;
};

export default function ApprovalDecision({
  approval,
  onFinished,
}: Props) {
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState<
    "approve" | "reject" | null
  >(null);
  const [resultDialog, setResultDialog] = useState<{
    title: string;
    description: string;
    link?: string;
    tone: "success" | "warning";
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Hanya tampil jika masih pending.
  if (approval.status !== "pending") {
    return null;
  }

  const submit = async (
    action: "approve" | "reject",
  ) => {
    try {
      setLoading(action);

      const res = await fetch(
        `${API}/approvals/${approval.id}/${action}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ note }),
        },
      );

      if (!res.ok) {
        const err = await res
          .json()
          .catch(() => null);

        alert(
          err?.message ||
            "Approval tidak dapat diproses",
        );

        onFinished?.();
        return;
      }

      const result = await res.json().catch(() => null);

      if (action === "approve") {
        if (result?.password_setup_notification?.sent) {
          setResultDialog({
            title: "Pengajuan disetujui",
            description: "Tautan pembuatan password telah dikirim ke email karyawan.",
            tone: "success",
          });
        } else if (result?.password_setup_notification?.developmentLink) {
          setResultDialog({
            title: "Pengajuan disetujui",
            description: "Email belum dikonfigurasi. Gunakan tautan development di bawah untuk membuat password akun karyawan.",
            link: result.password_setup_notification.developmentLink,
            tone: "warning",
          });
        } else if (result?.result?.password_setup_required) {
          setResultDialog({
            title: "Pengajuan disetujui, email belum terkirim",
            description: result?.password_setup_notification?.error || "Atur RESEND_API_KEY dan EMAIL_FROM pada konfigurasi backend untuk mengirim tautan melalui email.",
            tone: "warning",
          });
        } else {
          setResultDialog({
            title: "Pengajuan disetujui",
            description: "Pengajuan telah berhasil disetujui.",
            tone: "success",
          });
        }
      } else {
        alert(
          "Pengajuan berhasil ditolak.",
        );
      }

      onFinished?.();
    } catch (error) {
      console.error(error);

      alert(
        "Terjadi kesalahan saat memproses approval",
      );
    } finally {
      setLoading(null);
    }
  };

  return (
    <>
    <GlassCard
      className="
        space-y-3
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        text-[var(--fg)]
      "
    >
      {/* =====================================================
          NOTE
      ===================================================== */}

      <div className="space-y-2">
        <div>
          <h3
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Catatan Approver
          </h3>

          <p
            className="
              mt-0.5
              text-[11px]
              text-[var(--text-soft)]
            "
          >
            Tambahkan catatan jika diperlukan sebelum
            menyetujui atau menolak pengajuan.
          </p>
        </div>

        <textarea
          rows={4}
          value={note}
          onChange={(event) =>
            setNote(event.target.value)
          }
          placeholder="Catatan persetujuan / penolakan…"
          disabled={loading !== null}
          className="
            w-full
            resize-y
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-3
            py-3
            text-sm
            text-[var(--fg)]
            placeholder:text-[var(--text-soft)]
            outline-none
            transition-all
            duration-200

            focus:border-[var(--primary)]
            focus:ring-2
            focus:ring-[var(--primary)]/20

            disabled:cursor-not-allowed
            disabled:opacity-60
          "
        />
      </div>

    </GlassCard>
    <StickyActionCard
      icon={<CheckCircle2 size={16} />}
      title="Keputusan Approval"
      description="Pastikan catatan sudah sesuai sebelum memproses pengajuan."
      actionsClassName="sm:min-w-[280px]"
      action={
        <>
          <ActionButton
            variant="danger"
            icon={XCircle}
            size="sm"
            className="flex-1 justify-center sm:flex-none"
            loading={loading === "reject"}
            disabled={loading !== null}
            onClick={() => submit("reject")}
          >
            Reject
          </ActionButton>
          <ActionButton
            variant="primary"
            icon={CheckCircle2}
            size="sm"
            className="flex-1 justify-center sm:flex-none"
            loading={loading === "approve"}
            disabled={loading !== null}
            onClick={() => submit("approve")}
          >
            Approve
          </ActionButton>
        </>
      }
    />
    <BaseModal
      open={Boolean(resultDialog)}
      onClose={() => { setResultDialog(null); setCopied(false); }}
      title={resultDialog?.title}
      subtitle={resultDialog?.description}
      icon={resultDialog?.tone === "warning" ? <MailWarning size={18} /> : <CheckCircle2 size={18} />}
      size="md"
    >
      {resultDialog?.link ? <div className="space-y-3 p-5 pt-4">
        <div className="break-all rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 text-xs text-[var(--fg)]">{resultDialog.link}</div>
        <div className="flex flex-wrap gap-2">
          <a href={resultDialog.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-white">
            Buka tautan set password <ExternalLink size={14} />
          </a>
          <button type="button" onClick={async () => {
            try {
              await navigator.clipboard.writeText(resultDialog.link!);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--fg)]">
            <Copy size={14} /> {copied ? "Tersalin" : "Salin tautan"}
          </button>
        </div>
      </div> : <div className="p-5 pt-4" />}
    </BaseModal>
    </>
  );
}
