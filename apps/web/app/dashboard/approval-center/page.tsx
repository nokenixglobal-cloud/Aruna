//=========================================================
// D:\aruna\apps\web\app\dashboard\approval-center\page.tsx
//=========================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

import ApprovalTable from "./components/ApprovalTable";

/* ================= API ================= */
const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/* ================= TYPES ================= */
type ApprovalStatus = "pending" | "approved" | "rejected";

type Approval = {
  id: number;
  entity_type: string;
  entity_id: string;
  status: ApprovalStatus;
  created_at: string;
  nama?: string;
  jabatan_name?: string;
};

export default function ApprovalCenterPage() {
  const router = useRouter();

  const [rows, setRows] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(false);

  const [status, setStatus] = useState<string>("");
  const [entityType, setEntityType] = useState<string>("");

  /* ================= FETCH LIST ================= */
  const fetchData = async () => {
    setLoading(true);

    const params = new URLSearchParams();
    if (status) params.append("status", status);
    if (entityType) params.append("entity_type", entityType);

    const url = `${API}/approvals${params.toString() ? `?${params}` : ""}`;
    const res = await fetch(url, { credentials: "include" });
    const json = await res.json();

    setRows(json?.data ?? json ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [status, entityType]);

  /* ================= STATS ================= */
  const stats = {
    pending: rows.filter((r) => r.status === "pending").length,
    approved: rows.filter((r) => r.status === "approved").length,
    rejected: rows.filter((r) => r.status === "rejected").length,
  };

  /* ================= RENDER ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Approval Center"
        subtitle="Strategic Decision Control"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ===== SUMMARY ===== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard title="Pending" value={stats.pending} tone="warning" />
        <SummaryCard title="Approved" value={stats.approved} tone="success" />
        <SummaryCard title="Rejected" value={stats.rejected} tone="danger" />
      </div>

      {/* ===== FILTER ===== */}
      <GlassCard className="flex flex-col md:flex-row gap-4">
        <SelectDropdown
          label="Status"
          value={status}
          onChange={(v) => setStatus(v as string)}
          options={[
            { value: "", label: "Semua Status" },
            { value: "pending", label: "Pending" },
            { value: "approved", label: "Approved" },
            { value: "rejected", label: "Rejected" },
          ]}
        />
        <SelectDropdown
          label="Jenis Approval"
          value={entityType}
          onChange={(v) => setEntityType(v as string)}
          options={[
            { value: "", label: "Semua Jenis" },
            { value: "manpower", label: "Manpower" },
            { value: "jabatan", label: "Jabatan" },
            { value: "anggota_mutasi", label: "Mutasi Anggota" },
          ]}
        />
      </GlassCard>

      {/* ===== TABLE ===== */}
      <GlassCard>
        {loading ? (
          <div className="py-16 text-center text-muted-foreground">
            Memuat data approval…
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            title="Tidak ada approval"
            description="Sistem dalam kondisi sehat."
          />
        ) : (
          <ApprovalTable
            rows={rows}
            onDetail={(row) =>
              router.push(`/dashboard/approval-center/${row.id}`)
            }
            onApprove={() => {
              /* approve dilakukan di halaman detail */
            }}
            onReject={() => {
              /* reject dilakukan di halaman detail */
            }}
          />
        )}
      </GlassCard>
    </div>
  );
}
