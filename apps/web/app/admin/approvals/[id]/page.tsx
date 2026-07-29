//====================================================
// D:\aruna\apps\web\app\admin\approvals\[id]\page.tsx
//====================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AdminGuard from "../../adminGuard";
import { ArrowLeft } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function ApprovalDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  // ==========================
  // LOAD APPROVAL DETAIL
  // ==========================
  const loadDetail = async () => {
    try {
      const res = await fetch(`${API}/system/admin/approvals/${id}`, {
        credentials: "include",
      });
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadDetail();
  }, [id]);

  // ==========================
  // APPROVE
  // ==========================
  const handleApprove = async () => {
    if (!confirm("Yakin ingin approve?")) return;

    setProcessing(true);
    try {
      await fetch(`${API}/system/admin/approve-${data.entity_type}/${id}`, {
        method: "POST",
        credentials: "include",
      });
      alert("Berhasil di-approve");
      router.push("/admin/approvals");
    } finally {
      setProcessing(false);
    }
  };

  // ==========================
  // REJECT
  // ==========================
  const handleReject = async () => {
    if (!confirm("Yakin ingin reject?")) return;

    setProcessing(true);
    try {
      await fetch(`${API}/system/admin/reject/${id}`, {
        method: "POST",
        credentials: "include",
      });
      alert("Pengajuan ditolak");
      router.push("/admin/approvals");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <AdminGuard><p className="p-10">Memuat...</p></AdminGuard>;
  if (!data) return <AdminGuard><p className="p-10">Data tidak ditemukan</p></AdminGuard>;

  return (
    <AdminGuard>
      <div className="space-y-6">

				<PageHeader
					title="🔍 Detail Approval"
					subtitle="Tinjau data sebelum menyetujui pengajuan"
					actions={
						<QuickAction
							icon={ArrowLeft}
							label="Kembali"
							onClick={() => router.push("/admin/approvals")}
						/>
					}
				/>

        <GlassCard className="p-6 space-y-6">

          {/* INFO UMUM */}
          <div className="grid sm:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-gray-500">Tipe Approval</p>
              <p className="font-semibold text-lg">
                {data.entity_type === "company"
                  ? "Company"
                  : data.entity_type === "organizer"
                  ? "Event Organizer"
                  : data.entity_type}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Status</p>
              <p className="font-semibold">{data.status}</p>
            </div>

            <div>
              <p className="text-gray-500">Nama Entitas</p>
              <p className="font-semibold">{data.entity_name}</p>
            </div>

            <div>
              <p className="text-gray-500">Pemohon</p>
              <p className="font-semibold">{data.requested_by_name}</p>
            </div>

            <div>
              <p className="text-gray-500">Tanggal Pengajuan</p>
              <p>{new Date(data.created_at).toLocaleString("id-ID")}</p>
            </div>
          </div>

          {/* DETAIL KHUSUS */}
          {data.details && (
            <div>
              <h3 className="font-semibold mb-2">Detail Data</h3>
              <pre className="text-xs bg-gray-100 dark:bg-black/30 p-4 rounded-lg overflow-auto">
                {JSON.stringify(data.details, null, 2)}
              </pre>
            </div>
          )}

          {/* ACTION */}
					{data.status === "pending" && (
						<div className="flex gap-3 justify-end pt-4 border-t">
							<QuickAction
								label="Reject"
								variant="danger"
								onClick={handleReject}
								disabled={processing}
							/>
							<QuickAction
								label={processing ? "Memproses..." : "Approve"}
								onClick={handleApprove}
								disabled={processing}
							/>
						</div>
					)}

        </GlassCard>
      </div>
    </AdminGuard>
  );
}
