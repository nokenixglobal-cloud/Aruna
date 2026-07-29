//================================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\components\ApprovalDecision.tsx
// FINAL • CLEAN • TYPE-SAFE • REUSABLE
//================================================================================

"use client";

import { useState } from "react";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { Approval } from "../../types/approval.types";

const API = process.env.NEXT_PUBLIC_API_URL;

type Props = {
  approval: Approval;
  onFinished?: () => void; // opsional: untuk refresh via parent
};

export default function ApprovalDecision({ approval, onFinished }: Props) {
  const [note, setNote] = useState<string>("");
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);

  // hanya tampil jika masih pending
  if (approval.status !== "pending") return null;

  const submit = async (action: "approve" | "reject") => {
    try {
      setLoading(action);

      const res = await fetch(
        `${API}/approvals/${approval.id}/${action}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ note }),
        }
      );

    if (!res.ok) {
      const err = await res.json().catch(() => null);

      alert(err?.message || "Approval tidak dapat diproses");
      onFinished?.(); // tetap refresh supaya state sinkron
      return;
    }

    if (action === "approve") {
      alert("Pengajuan telah berhasil disetujui.");
    } else {
      alert("Pengajuan berhasil ditolak.");
    }
    
      // callback lebih bersih daripada reload
      onFinished?.();
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat memproses approval");
    } finally {
      setLoading(null);
    }
  };

  return (
    <GlassCard className="space-y-4">
      {/* NOTE */}
      <div>
        <h3 className="font-semibold mb-2">Catatan Approver</h3>
        <textarea
          className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          rows={4}
          placeholder="Catatan persetujuan / penolakan…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      {/* ACTIONS */}
      <div className="flex justify-end gap-2">
        <ActionButton
          variant="danger"
          loading={loading === "reject"}
          disabled={loading !== null}
          onClick={() => submit("reject")}
        >
          Reject
        </ActionButton>

        <ActionButton
          variant="secondary"
          loading={loading === "approve"}
          disabled={loading !== null}
          onClick={() => submit("approve")}
        >
          Approve
        </ActionButton>
      </div>
    </GlassCard>
  );
}