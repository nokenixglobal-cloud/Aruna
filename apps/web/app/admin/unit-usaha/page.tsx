// =================================================
// D:\aruna\apps\web\app\admin\unit-usaha\page.tsx
// =================================================

"use client";

import AdminGuard from "../adminGuard";
import { useEffect, useState } from "react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CartTable from "@/components/ui/tables/CartTable";

export default function AdminUnitUsaha() {
  const [units, setUnits] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [bidangFilter, setBidangFilter] = useState("all");

  /* ================= LOAD DATA ================= */
  const loadData = async () => {
    setLoading(true);
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

      const res = await fetch(`${API}/admin/unit-usaha`, {
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.text();
        console.error("API ERROR:", res.status, err);
        setUnits([]);
        setFiltered([]);
        return;
      }

      const json = await res.json();
      const data = Array.isArray(json?.data) ? json.data : [];
      setUnits(data);
      setFiltered(data);
    } catch (err) {
      console.error("Error load unit usaha:", err);
      setUnits([]);
      setFiltered([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const safeUnits = Array.isArray(units) ? units : [];

  /* ================= LIST BIDANG USAHA ================= */
  const bidangList = Array.from(
    new Set(safeUnits.map((u) => u.bidang_usaha).filter(Boolean))
  );

  /* ================= FILTER & SEARCH ================= */
  useEffect(() => {
    let data = [...safeUnits];

    if (search.trim()) {
      const s = search.toLowerCase();
      data = data.filter(
        (row) =>
          row.nama_unit?.toLowerCase().includes(s) ||
          (row.alamat_unit || "").toLowerCase().includes(s)
      );
    }

    if (bidangFilter !== "all") {
      data = data.filter((row) => row.bidang_usaha === bidangFilter);
    }

    setFiltered(data);
  }, [search, bidangFilter, units]);

  /* ================= TABLE COLUMNS ================= */
  const columns = [
    { key: "no", label: "No", width: "60px" },
    { key: "nama_perusahaan", label: "Nama Perusahaan" },
    { key: "bidang_usaha", label: "Bidang Usaha" },
    { key: "unit_usaha", label: "Unit Usaha" },
    { key: "deposit", label: "Deposit" },
    { key: "tgl_daftar", label: "Tanggal Daftar" },
    { key: "tgl_bayar", label: "Tanggal Bayar" },
    { key: "status", label: "Status" },
    { key: "aksi", label: "Aksi", width: "120px" },
  ];

  /* ================= UI ================= */
  return (
    <AdminGuard>
      <div className="space-y-6">
        <PageHeader
          title="📌 Daftar Unit Usaha"
          subtitle="Kelola unit usaha yang terdaftar dalam sistem"
        />

        <GlassCard className="p-6 space-y-6">
          {/* SEARCH + FILTER */}
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Cari nama unit atau alamat..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="
                w-full px-4 py-2.5 rounded-xl
                bg-white/70 dark:bg-white/5
                border border-gray-300 dark:border-white/10
                text-gray-800 dark:text-gray-200
                placeholder-gray-500 dark:placeholder-gray-400
                focus:ring-2 focus:ring-teal-500/40 outline-none
              "
            />

            <SelectDropdown
              placeholder="Filter Bidang Usaha"
              value={bidangFilter}
              onChange={(val) => setBidangFilter(val as string)}
              options={[
                { value: "all", label: "Semua Bidang Usaha" },
                ...bidangList.map((b) => ({ value: b, label: b })),
              ]}
              className="min-w-[220px]"
            />
          </div>

          {/* STATE */}
          {loading && (
            <p className="text-gray-600 dark:text-gray-400">Memuat data...</p>
          )}

          {!loading && filtered.length === 0 && (
            <EmptyState
              title="Data Unit Usaha Tidak Ditemukan"
              description="Tidak ada data unit usaha yang sesuai dengan pencarian atau filter."
            />
          )}

          {/* TABLE */}
          {!loading && filtered.length > 0 && (
            <CartTable
              columns={columns}
              data={filtered.map((row, idx) => ({
                no: idx + 1,

                nama_perusahaan: row.nama_perusahaan || "-",

                bidang_usaha: row.bidang_usaha || "-",

                unit_usaha: row.nama_unit || "-",

                deposit: `Rp ${Number(row.deposit_amount || 0).toLocaleString("id-ID")}`,

                tgl_daftar: row.tanggal_daftar
                  ? new Date(row.tanggal_daftar).toLocaleDateString("id-ID")
                  : "-",

                tgl_bayar: row.tanggal_bayar
                  ? new Date(row.tanggal_bayar).toLocaleDateString("id-ID")
                  : "Belum bayar",

                status: row.status === "active" ? (
                  <span className="bg-green-500/15 text-green-700 dark:text-green-300 px-3 py-1 rounded-lg text-sm">
                    Aktif
                  </span>
                ) : (
                  <span className="bg-gray-400/15 text-gray-600 dark:text-gray-300 px-3 py-1 rounded-lg text-sm">
                    Nonaktif
                  </span>
                ),

                aksi: (
                  <button
                    className={`px-3 py-1 rounded-lg text-sm font-semibold ${
                      row.status === "active"
                        ? "bg-red-500/10 text-red-600 hover:bg-red-500/20"
                        : "bg-teal-500/10 text-teal-600 hover:bg-teal-500/20"
                    }`}
                  >
                    {row.status === "active" ? "Nonaktifkan" : "Aktifkan"}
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
