//=================================================================
// apps\web\app\dashboard\(company)\company-profile\kepemilikan\page.tsx
//=================================================================

"use client";

import { useEffect, useState } from "react";
import { Users, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable from "@/components/ui/tables/CartTable";
import BaseModal from "@/components/modals/BaseModal";
import { useDashboardData } from "@/app/dashboard/DashboardDataContext";

/* ================= TYPES ================= */

type OwnerRow = {
  no?: number;
  id: string;

  // koperasi
  nomor_anggota?: string;
  nama?: string;
  status?: string;
  no_hp?: string;
  email?: string;
  total_simpanan?: number | string;

  // company
  name?: string;
  type?: string;
  role?: string;
  ownership_percent?: number;
};


/* ================= PAGE ================= */

export default function OwnershipAdapterPage() {
  const router = useRouter();

  // 🔥 SUMBER DATA RESMI DASHBOARD
  const { user, company } = useDashboardData();

  const isKoperasi =
    company?.company_type?.toLowerCase() === "koperasi";

  const [data, setData] = useState<OwnerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [targetId, setTargetId] = useState<string | null>(null);

/* ================= FETCH DATA ================= */
  const fetchData = async () => {
    setLoading(true);
    try {
      if (isKoperasi) {
        const res = await axios.get("/koperasi/anggota");

        const rows: any[] = Array.isArray(res.data)
          ? res.data
          : res.data?.data || [];

        const mapped = rows.map((a) => ({
          id: a.id,
          nomor_anggota: a.nomor_anggota,
          nama: a.nama,
          status: a.status,
          no_hp: a.no_hp,
          email: a.email,
          total_simpanan: a.total_simpanan,
        }));

        setData(mapped);
      } else {
        const res = await axios.get(`/company/owners/${company.id}`);

        const rows: any[] = Array.isArray(res.data)
          ? res.data
          : res.data?.data || [];

        const mapped = rows.map((p) => ({
          id: p.id,
          name: p.full_name,
          role: p.ownership_role,
          nik: p.nik,
          npwp: p.npwp,
          address: p.address,
        }));


        setData(mapped);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user, isKoperasi]);

  /* ================= DELETE ================= */

  const handleDelete = async () => {
    if (!targetId) return;

    if (isKoperasi) {
      await axios.delete(`/anggota/${targetId}`);
    } else {
      await axios.delete(`/company/owners/${targetId}`);
    }

    setTargetId(null);
    fetchData();
  };

  /* ================= ADD BUTTON ================= */

  const handleAdd = () => {
    if (isKoperasi) {
      router.push("/dashboard/anggota-shu/anggota/tambah");
    } else {
      router.push("/dashboard/company-profile/kepemilikan/tambah");
    }
  };

  /* ================= TABLE ================= */

const columns: any[] = isKoperasi
  ? [
      { 
        key: "no",
        label: "No",
        width: 60,
        render: (_: any, index: number) => index + 1,
      },
      { key: "nomor_anggota", label: "No. Anggota" },
      { key: "nama", label: "Nama Anggota" },
      { key: "status", label: "Status" },
      { key: "no_hp", label: "No. HP" },
      { key: "email", label: "Email" },
      {
        key: "total_simpanan",
        label: "Total Simpanan",
        render: (row: any) =>
          `Rp ${Number(row.total_simpanan || 0).toLocaleString("id-ID")}`,
      },
      {
        key: "aksi",
        label: "Aksi",
        render: (row: any) => (
          <ActionButton
            variant="secondary"
            onClick={() =>
              router.push(`/dashboard/anggota-shu/anggota/${row.id}`)
            }
          >
            Detail
          </ActionButton>
        ),
      },
    ]

: [
  {
    key: "no",
    label: "No",
    width: 60,
    render: (_: any, index: number) => index + 1,
  },
  { key: "name", label: "Nama Pemilik" },
  {
    key: "role",
    label: "Peran Kepemilikan",
    render: (row: any) =>
      row.role
        ?.toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c: string) => c.toUpperCase()),
  },

  { key: "nik", label: "No. KTP" },
  { key: "npwp", label: "NPWP" },
  { 
    key: "address", 
    label: "Alamat",
    render: (row: any) =>
      row.address ? row.address : "-",
  },
  {
    key: "aksi",
    label: "Aksi",
    render: (row: any) => (
      <ActionButton
        variant="destructive"
        onClick={() => setTargetId(row.id)}
      >
        <Trash2 size={16} />
      </ActionButton>
    ),
  },
];



  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title={
          isKoperasi
            ? "Daftar Anggota Koperasi"
            : "Struktur Kepemilikan Perusahaan"
        }
        subtitle={
          isKoperasi
            ? "Anggota adalah pemilik koperasi"
            : "Pemegang saham atau pemilik perusahaan"
        }
        icon={<Users size={24} />}
        className="mt-8"
        actions={
          <ActionButton variant="primary" onClick={handleAdd}>
            <Plus size={18} />
            {isKoperasi ? "Tambah Anggota" : "Tambah Pemilik"}
          </ActionButton>
        }
      />
        <CartTable
          columns={columns}
          data={data}
          striped
          hoverable
          loading={loading}
        />
      <BaseModal
        open={!!targetId}
        onClose={() => setTargetId(null)}
        title="Hapus Data"
      >
        <div className="space-y-4">
          <p>Yakin ingin menghapus data ini?</p>
          <div className="flex justify-end gap-2">
            <ActionButton variant="outline" onClick={() => setTargetId(null)}>
              Batal
            </ActionButton>
            <ActionButton variant="destructive" onClick={handleDelete}>
              Hapus
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
