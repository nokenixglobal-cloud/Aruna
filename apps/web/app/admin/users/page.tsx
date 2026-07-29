// ==================================================
// D:\aruna\apps\web\app\admin\users\page.tsx
// ==================================================
"use client";

import { useEffect, useState } from "react";
import AdminGuard from "../adminGuard";
import { useRouter } from "next/navigation";
// UI
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import SearchInput from "@/components/ui/forms/SearchInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import CartTable from "@/components/ui/tables/CartTable";
import ActionButton from "@/components/ui/buttons/ActionButton";

// ================= TYPES =================
interface UserRow {
  id: string;
  nama: string;
  email: string;
  no_hp?: string;
  role: string;          // ← dari core.roles.name (SUPER_ADMIN, TENANT_USER, dll)
  status_aktif: number;  // ← 1 / 0 dari DB
  provinsi?: string;
  kabupaten?: string;
  created_at: string;
}

export default function AdminUsersPage() {
  const [data, setData] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(false);

  // ================= FILTER STATE =================
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [role, setRole] = useState("all");
  const router = useRouter();

  const [provinsi, setProvinsi] = useState<{ id: string; name: string } | null>(null);
  const [kabupaten, setKabupaten] = useState<{ id: string; name: string } | null>(null);
  const [kecamatan, setKecamatan] = useState<{ id: string; name: string } | null>(null);
  const [desa, setDesa] = useState<{ id: string; name: string } | null>(null);

  // ================= TABLE =================
  const columns = [
    { key: "no", label: "No", width: "50px" },
    { key: "name", label: "Nama User" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role" },
    { key: "wilayah", label: "Wilayah" },
    { key: "status", label: "Status" },
    { key: "aksi", label: "Aksi", width: "220px" },
  ];

  // ================= LOAD USERS =================
  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      try {
        const API =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

        const params = new URLSearchParams();

        if (search) params.append("search", search);
        if (status !== "all") params.append("status", status);
        if (role !== "all") params.append("role", role);

        if (provinsi?.id) params.append("provinsi_id", provinsi.id);
        if (kabupaten?.id) params.append("kabupaten_id", kabupaten.id);
        if (kecamatan?.id) params.append("kecamatan_id", kecamatan.id);
        if (desa?.id) params.append("desa_id", desa.id);

        const res = await fetch(
          `${API}/admin/users?${params.toString()}`,
          { credentials: "include" }
        );

        const json = await res.json();
        setData(Array.isArray(json.data) ? json.data : []);
        
      } catch (err) {
        console.error("LOAD USERS ERROR:", err);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [search, status, role, provinsi, kabupaten, kecamatan, desa]);


const handleToggleUser = async (
  id: string,
  isActive: boolean
) => {
  try {
    const API =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

    await fetch(`${API}/admin/users/${id}/toggle`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        is_active: !isActive,
      }),
    });

    setData((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              status_aktif: isActive ? 0 : 1,
            }
          : u
      )
    );
  } catch (err) {
    console.error(err);
  }
};
  
  return (
    <AdminGuard>
      <div className="space-y-6">
        <PageHeader
          title="👤 Data Users"
          subtitle="Manajemen seluruh pengguna (Buyer, Seller, Admin)"
        />

        <GlassCard className="p-6 space-y-6">
          {/* ================= FILTER UTAMA ================= */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

            <SelectDropdown
              label="Role User"
              placeholder="Semua Role"
              value={role}
              onChange={(v) => setRole(v as string)}
              options={[
                { value: "all", label: "Semua Role" },
                { value: "buyer", label: "Buyer" },
                { value: "seller", label: "Seller" },
                { value: "admin", label: "Admin" },
              ]}
            />

            <SelectDropdown
              label="Status"
              placeholder="Semua Status"
              value={status}
              onChange={(v) => setStatus(v as string)}
              options={[
                { value: "all", label: "Semua Status" },
                { value: "active", label: "Aktif" },
                { value: "inactive", label: "Nonaktif" },
                { value: "blocked", label: "Diblokir" },
              ]}
            />
          </div>

          {/* ================= FILTER WILAYAH (WAJIB) ================= */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <AutoCompleteInput
              label="Provinsi"
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/provinsi`}
              value={provinsi?.id || ""}
              displayValue={provinsi?.name || ""}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                setProvinsi(item ? {id: v ?? "", name: String(item["name"] ?? ""),} : null);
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
                setKabupaten(item ? {id: v ?? "", name: String(item["name"] ?? ""),} : null);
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
                setKecamatan(item ? {id: v ?? "", name: String(item["name"] ?? ""),} : null);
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
                setDesa(item ? {id: v ?? "", name: String(item["name"] ?? ""),} : null);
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
                    name: u.nama,
                    email: u.email,
                    role: u.role.toUpperCase(),
                    wilayah: `${u.kabupaten || "-"}, ${u.provinsi || "-"}`,
                    status: u.status_aktif === 1 ? "Aktif" : "Nonaktif",
                    aksi: (
                      <div className="flex gap-2">
                        <ActionButton
                          size="sm"
                          onClick={() => router.push(`/admin/users/${u.id}`)}
                        >
                          Detail
                        </ActionButton>

                        <ActionButton
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleToggleUser(
                              u.id,
                              u.status_aktif === 1
                            )
                          }
                        >
                          {u.status_aktif === 1
                            ? "Nonaktifkan"
                            : "Aktifkan"}
                        </ActionButton>

                        <ActionButton size="sm" variant="danger">
                          Block
                        </ActionButton>
                      </div>
                    ),
                  }))
                : []
            }
          />

          {!loading && data.length === 0 && (
          <EmptyState
            title="Belum Ada Data User"
            description="Belum ada user yang terdaftar."
          />
          )}
        </GlassCard>
      </div>
    </AdminGuard>
  );
}
