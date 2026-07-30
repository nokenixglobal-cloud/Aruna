//==============================================================
// apps\web\app\dashboard\(company)\pengaturan\team-access\page.tsx
//==============================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { UserPlus, Shield } from "lucide-react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";

/* ========================================================================= */
/* TYPES                                                                     */
/* ========================================================================= */

type TeamRole = "tenant_admin" | "staff";

type MenuAccess = {
  dashboard: boolean;
  penjualan: boolean;
  pesanan: boolean;
  produk: boolean;
  laporan: boolean;
  pengaturan: boolean;
};

type Jabatan = {
  id: string;
  name: string;
  level: number;
  is_active: boolean;
};

type TeamUser = {
  manpower_id: string;
  user_id: string;
  nama: string;
  email: string;
  no_hp: string | null;
  jabatan_name: string | null;
  penempatan_name: string | null;
  status_aktif: number;
  is_admin: boolean;
  roles: string;
  permissions: {
    feature_key: string;
    action: string;
  }[];
};

/* ========================================================================= */
/* DEFAULT ACCESS TEMPLATE                                                   */
/* ========================================================================= */

const DEFAULT_ACCESS: Record<TeamRole, MenuAccess> = {
  tenant_admin: {
    dashboard: true,
    penjualan: true,
    pesanan: true,
    produk: true,
    laporan: true,
    pengaturan: false,
  },
  staff: {
    dashboard: true,
    penjualan: true,
    pesanan: false,
    produk: false,
    laporan: false,
    pengaturan: false,
  },
};

/* ========================================================================= */
/* API                                                                       */
/* ========================================================================= */

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

function unwrap(res: any) {
  return res?.data ?? res;
}

async function apiGetJabatan(): Promise<Jabatan[]> {
  const res = await fetch(`${API_BASE}/company-hrd/jabatan`, {
    credentials: "include",
  });
  return unwrap(await res.json());
}

async function apiGetTeam(): Promise<TeamUser[]> {
  const res = await fetch(`${API_BASE}/company-hrd/team`, {
    credentials: "include",
  });
  return unwrap(await res.json());
}

async function apiInviteTeam(data: {
  name: string;
  email: string;
  jabatan_id: string;
  role: TeamRole;
  access: MenuAccess;
}) {
  const res = await fetch(`${API_BASE}/company-hrd/team`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  });
  return unwrap(await res.json());
}

async function apiToggleActive(id: string) {
  await fetch(`${API_BASE}/company-hrd/team/${id}/toggle`, {
    method: "PATCH",
    credentials: "include",
  });
}

/* ========================================================================= */
/* PAGE                                                                      */
/* ========================================================================= */

export default function TimAksesPage() {
  const router = useRouter();

  const [jabatans, setJabatans] = useState<Jabatan[]>([]);
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [openPermissions, setOpenPermissions] = useState<Record<string, boolean>>({});

  const [form, setForm] = useState({
    name: "",
    email: "",
    jabatan_id: "",
    role: "staff" as TeamRole,
    access: DEFAULT_ACCESS.staff,
  });

  useEffect(() => {
    apiGetJabatan().then(setJabatans);
    apiGetTeam().then(setUsers);
  }, []);

  const togglePermission = (id: string) => {
    setOpenPermissions((p) => ({
      ...p,
      [id]: !p[id],
    }));
  };

  const toggleActive = async (u: TeamUser) => {
    await apiToggleActive(u.user_id);

    setUsers((p) =>
      p.map((x) =>
        x.user_id === u.user_id
          ? { ...x, status_aktif: x.status_aktif === 1 ? 0 : 1 }
          : x
      )
    );
  };

  async function removeUser(id: string) {
    if (!confirm("Yakin lepaskan anggota ini dari tim?")) return;

    await axios.delete(`/company-hrd/team/${id}`);
    setUsers((prev) => prev.filter((u) => u.user_id !== id));
  }

  const handleEditUser = (u: TeamUser) => {
    router.push(`/dashboard/pengaturan/tim-akses/edit/${u.user_id}`);
  };

  /* ================= PERMISSION GROUPER ================= */

  const renderPermissions = (permissions: any[]) => {
    if (!permissions?.length) {
      return (
        <div className="text-sm text-gray-400">
          Tidak ada permission aktif
        </div>
      );
    }

    const uniqueFeatures = Array.from(
      new Set(permissions.map((p: any) => p.feature_key))
    );

    const grouped: Record<string, Record<string, string[]>> = {};

    uniqueFeatures.forEach((feature: string) => {
      const parts = feature.split(".");
      const l1 = parts[0];
      const l2 = parts[1];
      const l3 = parts[2];

      if (!grouped[l1]) grouped[l1] = {};
      if (l2) {
        if (!grouped[l1][l2]) grouped[l1][l2] = [];
        if (l3) grouped[l1][l2].push(l3);
      }
    });

    return (
      <div className="space-y-5">
        {Object.entries(grouped).map(([l1, l2s]) => (
          <div key={l1}>
            <div className="font-semibold">{l1}</div>

            {Object.entries(l2s).map(([l2, l3s]) => (
              <div key={l2} className="pl-4">
                <div className="text-sm font-medium">{l2}</div>

                <div className="grid md:grid-cols-3 text-sm pl-3">
                  {l3s.map((l3, i) => (
                    <div key={i}>• {l3}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  };

  /* ================= RENDER ================= */

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Tim & Akses"
        subtitle="Kelola anggota tim dan hak akses sistem"
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            onClick={() =>
              router.push("/dashboard/pengaturan/team-access/tambah")
            }
          >
            <UserPlus size={16} /> Tambah Anggota
          </ActionButton>
        }
      />

      <GlassCard>

        <div className="flex justify-between mb-4">
          <h3 className="font-bold text-lg">Daftar Anggota</h3>
          <span className="text-xs text-gray-500">
            Total: {users.length}
          </span>
        </div>

        <div className="space-y-4">

          {users.map((u) => (
            <div
              key={u.manpower_id}
              className="p-5 rounded-2xl border bg-white/60 dark:bg-white/5 space-y-4"
            >

              {/* HEADER */}
              <div className="flex justify-between">

                <div>
                  <p className="font-semibold">{u.nama}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs ${
                    u.status_aktif === 1
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-600"
                  }`}
                >
                  {u.status_aktif === 1 ? "Aktif" : "Nonaktif"}
                </span>

              </div>

              {/* INFO */}
              <div className="grid md:grid-cols-3 gap-4 text-sm">

                <div>
                  <div className="text-xs text-gray-500">No HP</div>
                  <div className="font-medium">{u.no_hp || "-"}</div>
                </div>

                <div>
                  <div className="text-xs text-gray-500">Jabatan</div>
                  <div className="font-medium">
                    {u.jabatan_name || "-"}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-gray-500">Penempatan</div>
                  <div className="font-medium">
                    {u.penempatan_name || "-"}
                  </div>
                </div>

              </div>

              {/* ROLES */}
              <div className="flex gap-2 flex-wrap">
                {u.roles
                  ?.split(",")
                  .map((r) => r.trim())
                  .filter(Boolean)
                  .map((r) => (
                    <span
                      key={r}
                      className="px-2 py-1 text-xs rounded bg-blue-100 text-blue-700"
                    >
                      {r}
                    </span>
                  ))}
              </div>

              {/* ACTION */}
              <div className="flex flex-wrap gap-2 pt-3 border-t">

                <ActionButton
                  variant={u.status_aktif === 1 ? "secondary" : "danger"}
                  onClick={() => toggleActive(u)}
                >
                  {u.status_aktif === 1 ? "Nonaktifkan" : "Aktifkan"}
                </ActionButton>

                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() => handleEditUser(u)}
                >
                  Edit
                </ActionButton>

                <ActionButton
                  variant="danger"
                  size="sm"
                  onClick={() => removeUser(u.user_id)}
                >
                  Keluarkan
                </ActionButton>

                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() => togglePermission(u.user_id)}
                >
                  {openPermissions[u.user_id]
                    ? "Tutup Akses ▲"
                    : "Lihat Akses ▼"}
                </ActionButton>

              </div>

              {/* PERMISSIONS */}
              {openPermissions[u.user_id] && (
                <div className="pt-4 border-t">
                  {renderPermissions(u.permissions)}
                </div>
              )}

            </div>
          ))}

        </div>

      </GlassCard>

    </div>
  );
}