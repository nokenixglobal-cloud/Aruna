//==============================================================
// D:\aruna\apps\web\app\dashboard\approval-center\[id]\page.tsx
//==============================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

import ApprovalHeader from "./components/ApprovalHeader";
import ApprovalMeta from "./components/ApprovalMeta";
import ApprovalDecision from "./components/ApprovalDecision";
import DomainRenderer from "./components/DomainRenderer";

/* ================= API ================= */
const API = process.env.NEXT_PUBLIC_API_URL;

/* ================= TYPES ================= */
export type ApprovalStatus = "pending" | "approved" | "rejected";

export type Approval = {
  id: string;
  company_id: string;
  entity_type: string;
  entity_id: string;
  status: ApprovalStatus;
  requested_by?: string;
  approved_by?: string | null;
  approved_at?: string | null;
  note?: string | null;
  created_at: string;
};

/* ================= PAGE ================= */
export default function ApprovalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [approval, setApproval] = useState<Approval | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ================= FETCH APPROVAL ================= */
  useEffect(() => {
    if (!id) return;

    const loadApproval = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${API}/approvals/${id}`, {
          credentials: "include",
        });

        if (!res.ok) {
          throw new Error("Gagal memuat detail approval");
        }

        const json = await res.json();
        setApproval(json?.data ?? json);
      } catch (err) {
        setError("Approval tidak ditemukan atau tidak dapat diakses");
        setApproval(null);
      } finally {
        setLoading(false);
      }
    };

    loadApproval();
  }, [id]);

  /* ================= UI STATES ================= */
  if (loading) {
    return (
      <div className="p-6 text-muted-foreground">
        Memuat detail approval…
      </div>
    );
  }

  if (error || !approval) {
    return (
      <div className="p-6 text-muted-foreground">
        {error ?? "Approval tidak ditemukan"}
      </div>
    );
  }

  /* ================= RENDER ================= */
  return (
    <div className="space-y-6 pb-24 px-4 max-w-5xl mx-auto">
      {/* ===== HEADER ===== */}
      <ApprovalHeader approval={approval} />

      {/* ===== META ===== */}
      <ApprovalMeta approval={approval} />

      {/* ===== DOMAIN DETAIL (MANPOWER / JABATAN / ANGGOTA MUTASI) ===== */}
      <DomainRenderer approval={approval} />

      {/* ===== DECISION (APPROVE / REJECT) ===== */}
      <ApprovalDecision
        approval={approval}
        onFinished={() => router.back()}
      />

      {/* ===== BACK ===== */}
      <GlassCard>
        <ActionButton variant="outline" onClick={() => router.back()}>
          Kembali
        </ActionButton>
      </GlassCard>
    </div>
  );
}
