// ============================================
// D:\aruna\apps\web\app\admin\tenant-company\page.tsx
// ============================================

"use client";

import { useEffect, useState } from "react";
import AdminGuard from "../adminGuard";

// UI Components
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import SearchInput from "@/components/ui/forms/SearchInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CartTable from "@/components/ui/tables/CartTable";

export default function AdminTenantsCompany() {
  const [data, setData] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const loadData = async () => {
    setLoading(true);
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
      const res = await fetch(`${API}/admin/tenant-company`, {
        credentials: "include",
      });
      const json = await res.json();
      const arr = Array.isArray(json.data) ? json.data : [];
      setData(arr);
      setFiltered(arr);
    } catch {
      setData([]);
      setFiltered([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    let d = [...data];

    if (status !== "all") {
    if (status === "approved") d = d.filter((c) => c.status === 1);
    if (status === "pending") d = d.filter((c) => c.status !== 1);
      if (status === "pending") d = d.filter((c) => !c.is_approved);
    }

    if (search.trim()) {
      const s = search.toLowerCase();
      d = d.filter(
        (c) =>
          (c.company_name || "").toLowerCase().includes(s) ||
          (c.email || "").toLowerCase().includes(s)
      );
    }

    setFiltered(d);
  }, [search, status, data]);

  const columns = [
    { key: "no", label: "No", width: "50px" },
    { key: "nama_perusahaan", label: "Nama Perusahaan" },
    { key: "alamat_perusahaan", label: "Alamat Perusahaan" },
    { key: "bidang_usaha", label: "Bidang Usaha" },
    { key: "unit_usaha", label: "Unit Usaha" },
    { key: "status", label: "Status" },
  ];

  return (
    <AdminGuard>
      <div className="space-y-6">
        <PageHeader
          title="🏢 Tenant Company"
          subtitle="Perusahaan tenant berbayar dengan approval dan unit usaha"
        />

        <GlassCard className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SearchInput
              placeholder="Cari nama perusahaan atau email..."
              value={search}
              onChange={(value) => setSearch(value)}
            />

            <SelectDropdown
              value={status}
              onChange={(value) => setStatus(value as string)}
              placeholder="Filter Status"
              options={[
                { value: "all", label: "Semua Status" },
                { value: "approved", label: "Disetujui" },
                { value: "pending", label: "Menunggu Approval" },
              ]}
            />
          </div>

          {loading && <p className="text-gray-400">Memuat data...</p>}

          {!loading && filtered.length > 0 && (
          <CartTable
            columns={columns}
              data={filtered.map((c, i) => ({
                no: i + 1,
                nama_perusahaan: c.nama_perusahaan || "-",
                alamat_perusahaan: c.alamat_perusahaan || "-",
                bidang_usaha: c.bidang_usaha || "-",
                unit_usaha: c.jumlah_unit ? `${c.jumlah_unit} Unit` : "-",
                status:
                  c.status === "Menunggu Approval"
                    ? "Menunggu Approval"
                    : c.status === "Tidak Aktif"
                    ? "Tidak Aktif"
                    : "Aktif",
              }))}
          />

          )}

          {!loading && filtered.length === 0 && (
            <EmptyState
              title="Tenant Company Tidak Ditemukan"
              description="Tidak ada data tenant company yang sesuai dengan pencarian."
            />
          )}
        </GlassCard>
      </div>
    </AdminGuard>
  );
}
