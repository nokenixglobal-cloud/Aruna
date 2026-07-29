// ================================================
// D:\aruna\apps\web\app\admin\tenant-user\page.tsx
// ================================================

"use client";

import { useEffect, useState } from "react";
import AdminGuard from "../adminGuard";

// UI Components
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import SearchInput from "@/components/ui/forms/SearchInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import CartTable from "@/components/ui/tables/CartTable";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function AdminTenantsSeller() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // ================= FILTER STATE =================
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [bidangUsaha, setBidangUsaha] = useState("all");
  const [bidangUsahaList, setBidangUsahaList] = useState<
    { kode: string; nama: string }[]
  >([]);

  const [provinsi, setProvinsi] = useState<{ id: string; name: string } | null>(null);
  const [kabupaten, setKabupaten] = useState<{ id: string; name: string } | null>(null);
  const [kecamatan, setKecamatan] = useState<{ id: string; name: string } | null>(null);
  const [desa, setDesa] = useState<{ id: string; name: string } | null>(null);

  // ================= TABLE =================
  const columns = [
    { key: "no", label: "No", width: "50px" },
    { key: "tenant", label: "Tenant" },
    { key: "email", label: "Email" },
    { key: "bidang", label: "Bidang Usaha" },
    { key: "wilayah", label: "Wilayah" },
    { key: "status", label: "Status" },
    { key: "aksi", label: "Aksi", width: "200px" },
  ];

  // ================= LOAD BIDANG USAHA =================
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/system/settings/business-fields`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(res => res.json())
      .then(json => {
        setBidangUsahaList(Array.isArray(json) ? json : []);
      });
  }, []);

// ================= LOAD TENANT SELLER =================
useEffect(() => {
  const loadTenantSeller = async () => {
    setLoading(true);
    try {
      const API =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

      const params = new URLSearchParams();

      if (search) params.append("search", search);
      if (status !== "all") params.append("status", status);
      if (bidangUsaha !== "all") params.append("sector_uuid", bidangUsaha);

      if (provinsi?.id) params.append("provinsi_id", provinsi.id);
      if (kabupaten?.id) params.append("kabupaten_id", kabupaten.id);
      if (kecamatan?.id) params.append("kecamatan_id", kecamatan.id);
      if (desa?.id) params.append("desa_id", desa.id);

      const res = await fetch(
        `${API}/admin/tenant-seller?${params.toString()}`,
        { credentials: "include" }
      );

      const json = await res.json();
      const arr = Array.isArray(json.data) ? json.data : [];
      setData(arr);

      setData(arr);
    } catch (err) {
      console.error("LOAD TENANT SELLER ERROR:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  loadTenantSeller();
}, [
  search,
  status,
  bidangUsaha,
  provinsi,
  kabupaten,
  kecamatan,
  desa,
]);

  return (
    <AdminGuard>
      <div className="space-y-6">
        <PageHeader
          title="🏪 Tenant User (Seller)"
          subtitle="Manajemen seller marketplace berbasis wilayah"
        />

        <GlassCard className="p-6 space-y-6">
          {/* ================= FILTER BAR ATAS ================= */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* SEARCH */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">
                Nama / Email
              </label>
              <SearchInput
                placeholder="Cari nama atau email..."
                value={search}
                onChange={(value) => setSearch(value)}
              />
            </div>

            {/* BIDANG USAHA */}
            <SelectDropdown
              label="Bidang Usaha"
              placeholder="Semua Bidang Usaha"
              value={bidangUsaha}
              onChange={(value) => setBidangUsaha(value as string)}
              options={[
                { value: "all", label: "Semua Bidang Usaha" },
                ...bidangUsahaList.map(b => ({
                  value: b.kode,
                  label: b.nama,
                })),
              ]}
            />

            {/* STATUS */}
            <SelectDropdown
              label="Status"
              placeholder="Semua Status"
              value={status}
              onChange={(value) => setStatus(value as string)}
              options={[
                { value: "all", label: "Semua Status" },
                { value: "active", label: "Aktif" },
                { value: "inactive", label: "Nonaktif" },
                { value: "pending", label: "Menunggu Approval" },
              ]}
            />
          </div>

          {/* ================= FILTER WILAYAH ================= */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <AutoCompleteInput
              label="Provinsi"
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/provinsi`}
              value={provinsi?.id || ""}
              displayValue={provinsi?.name || ""}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                setProvinsi(item ? {id: v ?? "", name: String(item["name"] ?? ""),}: null);
                setKabupaten(null);
                setKecamatan(null);
                setDesa(null);
              }}
            />

            <AutoCompleteInput
              label="Kab / Kota"
              disabled={!provinsi}
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kabupaten?provinsi_id=${provinsi?.id}`}
              value={kabupaten?.id || ""}
              displayValue={kabupaten?.name || ""}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                setKabupaten(item ? {id: v ?? "", name: String(item["name"] ?? ""),}: null);
                setKecamatan(null);
                setDesa(null);
              }}
            />

            <AutoCompleteInput
              label="Kecamatan"
              disabled={!kabupaten}
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kecamatan?kabupaten_id=${kabupaten?.id}`}
              value={kecamatan?.id || ""}
              displayValue={kecamatan?.name || ""}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                setKecamatan(item ? {id: v ?? "", name: String(item["name"] ?? ""),}: null);
                setDesa(null);
              }}
            />

            <AutoCompleteInput
              label="Desa"
              disabled={!kecamatan}
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/desa?kecamatan_id=${kecamatan?.id}`}
              value={desa?.id || ""}
              displayValue={desa?.name || ""}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                setDesa(item ? {id: v ?? "", name: String(item["name"] ?? ""),}: null);
              }}
            />
          </div>

          {/* ================= TABLE ================= */}
          <CartTable
            columns={columns}
            data={
              data.length > 0
                ? data.map((u, i) => ({
                    no: i + 1,
                    tenant: u.nama,
                    email: u.email,
                    bidang: u.bidang_nama,
                    wilayah: `${u.kabupaten}, ${u.provinsi}`,
                    status: u.is_active ? "Aktif" : "Nonaktif",
                    aksi: (
                      <div className="flex gap-2">
                        <ActionButton size="sm">Detail</ActionButton>
                        <ActionButton size="sm" variant="outline">
                          Toggle
                        </ActionButton>
                        <ActionButton size="sm" variant="secondary">
                          Approve
                        </ActionButton>
                      </div>
                    ),
                  }))
                : []
            }
          />

          {!loading && data.length === 0 && (
            <EmptyState
              title="Belum Ada Data Tenant User"
              description="Belum terdapat data tenant user yang dapat ditampilkan."
            />
          )}
        </GlassCard>
      </div>
    </AdminGuard>
  );
}
