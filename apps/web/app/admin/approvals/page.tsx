// =================================================
// D:\aruna\apps\web\app\admin\approvals\page.tsx
// =================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminGuard from "../adminGuard";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import CartTable from "@/components/ui/tables/CartTable";

export default function AdminApprovals() {
  const [approvals, setApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  // ======================================================
  // LOAD APPROVAL DATA
  // ======================================================
  const loadApprovals = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/system/admin/approvals?status=pending`, {
        credentials: "include",
        cache: "no-store",
      });

      const json = await res.json();
      setApprovals(Array.isArray(json) ? json : []);
    } catch (err) {
      console.error("Error load approvals:", err);
      setApprovals([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApprovals();
  }, []);

  // ======================================================
  // TABLE COLUMNS
  // ======================================================
  const columns = [
    { key: "no", label: "No", width: "50px" },
    { key: "tipe", label: "Tipe" },
    { key: "nama", label: "Nama Entitas" },
    { key: "pemohon", label: "Pemohon" },
    { key: "tanggal", label: "Tanggal Pengajuan" },
    { key: "status", label: "Status" },
    { key: "aksi", label: "Aksi", width: "120px" },
  ];

  // ======================================================
  // RENDER
  // ======================================================
  return (
    <AdminGuard>
      <div className="space-y-6">
        <PageHeader
          title="📝 Approval Center"
          subtitle="Semua pengajuan yang membutuhkan persetujuan admin"
        />

        <GlassCard className="p-6 space-y-6">

          {loading && (
            <p className="text-gray-700 dark:text-gray-300">Memuat data...</p>
          )}

          {!loading && approvals.length === 0 && (
            <div className="text-center py-10 px-6 rounded-xl border bg-gray-50 dark:bg-white/5 border-gray-300 dark:border-white/10">
              <div className="text-4xl mb-2">📭</div>
              <p className="text-lg font-semibold">Tidak ada approval menunggu</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Semua pengajuan sudah diproses.
              </p>
            </div>
          )}

          {!loading && approvals.length > 0 && (
            <CartTable
              columns={columns}
              data={approvals.map((a: any, i: number) => ({
                no: i + 1,

                tipe:
                  a.entity_type === "company"
                    ? "Company"
                    : a.entity_type === "organizer"
                    ? "Event Organizer"
                    : a.entity_type?.toUpperCase(),

                nama: a.entity_name || "-",

                pemohon: a.requested_by_name || "-",

                tanggal: new Date(a.created_at).toLocaleDateString("id-ID"),

                status: (
                  <span className="px-3 py-1 rounded-lg text-sm bg-yellow-500/15 text-yellow-700 dark:text-yellow-300">
                    {a.status}
                  </span>
                ),

                aksi: (
                  <button
                    onClick={() => router.push(`/admin/approvals/${a.id}`)}
                    className="text-teal-700 dark:text-teal-300 hover:underline font-semibold"
                  >
                    Review
                  </button>
                ),
              }))}
            />
          )}

        </GlassCard>
      </div>
    </AdminGuard>
  );
}
