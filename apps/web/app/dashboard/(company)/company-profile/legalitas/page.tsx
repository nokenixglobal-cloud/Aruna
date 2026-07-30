//===================================================================
// apps\web\app\dashboard\(company)\company-profile\legalitas\page.tsx
//===================================================================

"use client";

import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import { useEffect, useState } from "react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import StatCard from "@/components/ui/cards/StatCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";

type LegalitasRow = {
  id: string;
  jenis: string;
  nama: string;
  nomor: string;
  tanggal: string;
  status: string;
};

export default function DashboardLegalitas() {
  const base = "/dashboard/company-profile/legalitas";

  const [data, setData] = useState<LegalitasRow[]>([]);
  const [summary, setSummary] = useState({
    total: 0,
    aktif: 0,
    expired: 0,
    warning: 0,
  });

  const [openModal, setOpenModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [targetDeleteId, setTargetDeleteId] = useState<string | null>(null);

  /* ================= LOAD ================= */

  const loadData = async () => {
    const res = await axios.get("/company/legalitas");

    const list = res.data?.data || res.data || [];

    const now = new Date();

    let aktif = 0;
    let expired = 0;
    let warning = 0;

    const mapped = list.map((d: any) => {
      let status = "aktif";

      if (d.tanggal_berakhir) {
        const exp = new Date(d.tanggal_berakhir);
        const diff =
          (exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

        if (diff < 0) {
          status = "expired";
          expired++;
        } else if (diff <= 30) {
          status = "warning";
          warning++;
        } else {
          aktif++;
        }
      } else {
        aktif++;
      }

      return {
        id: d.id,
        jenis: "-", // karena BE tidak ada
        nama: d.nama,
        nomor: d.nomor || "-",
        tanggal: d.tanggal_terbit, // pakai ini
        status,
      };
    });

    setData(mapped);
    setSummary({
      total: mapped.length,
      aktif,
      expired,
      warning,
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ================= DELETE ================= */

  const handleDelete = async () => {
    if (!targetDeleteId) return;

    await fetch(`/api/company/legalitas/${targetDeleteId}`, {
      method: "DELETE",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "tenant-password": passwordInput, // ⬅️ INI
      },
    });

    setOpenModal(false);
    setPasswordInput("");
    setTargetDeleteId(null);

    await loadData();
  };

  /* ================= TABLE ================= */

  const columns: TableColumn<LegalitasRow>[] = [
    { key: "no", label: "No", className: "w-12" },
    { key: "jenis", label: "Jenis" },
    { key: "nama", label: "Nama Dokumen" },
    { key: "nomor", label: "Nomor" },
    { key: "tanggal", label: "Berlaku" },
    { key: "status", label: "Status" },
    {
      key: "aksi",
      label: "Aksi",
      align: "right",
      render: (row, index) => (
        <div className="flex items-center justify-end gap-2">

          <ActionButton
            icon={Eye}
            variant="ghost"
            size="sm"
            title="Detail"
            onClick={() => alert(`Detail ${row.nama}`)}
          />

          <ActionButton
            icon={Pencil}
            variant="ghost"
            size="sm"
            title="Edit"
            onClick={() => alert(`Edit ${row.nama}`)}
          />

          <ActionButton
            icon={<Trash2 size={16} />}
            variant="ghost"
            size="sm"
            title="Hapus"
            className="!text-red-500"
            onClick={() => {
              setTargetDeleteId(row.id);
              setOpenModal(true);
            }}
          />
        </div>
      ),
    },
  ];

  const tableData = data.map((d, i) => ({
    ...d,
    no: i + 1,
    tanggal: d.tanggal
      ? new Date(d.tanggal).toLocaleDateString("id-ID")
      : "-",
  }));

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Dashboard Legalitas"
        subtitle="Monitoring dokumen legal perusahaan"
        icon={<FileText size={24} />}
        className="mt-8"
      />

      {/* ================= STAT ================= */}
      <div className="grid md:grid-cols-4 gap-4">

        <StatCard
          title="Total Dokumen"
          value={summary.total}
          icon={<FileText size={18} />}
        />

        <StatCard
          title="Aktif"
          value={summary.aktif}
          icon={<CheckCircle2 size={18} />}
          color="green"
        />

        <StatCard
          title="Akan Expired"
          value={summary.warning}
          icon={<AlertTriangle size={18} />}
          color="yellow"
        />

        <StatCard
          title="Expired"
          value={summary.expired}
          icon={<Clock size={18} />}
          color="red"
        />

      </div>

      {/* ================= TABLE ================= */}
      <GlassCard className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <FileText size={18} />
            Daftar Legalitas
          </div>
          <Link href={`${base}/tambah`}>
            <ActionButton
              label="Tambah Legalitas"
              icon={<Plus size={18} />}
              variant="secondary"
            />
          </Link>

        </div>

        <CartTable
          columns={columns}
          data={tableData}
          striped
          hoverable
        />

      </GlassCard>

      {/* ================= MODAL ================= */}
      <BaseModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Konfirmasi Hapus"
      >

        <div className="space-y-4">

          <p className="text-sm">
            Masukkan password <strong>owner</strong> untuk menghapus data ini.
          </p>

          <TextInput
            type="password"
            label="Password"
            value={passwordInput}
            onChange={(v) => setPasswordInput(String(v))}
          />

          <div className="flex justify-end gap-2">

            <ActionButton
              variant="outline"
              onClick={() => setOpenModal(false)}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="destructive"
              onClick={handleDelete}
            >
              Hapus
            </ActionButton>

          </div>

        </div>

      </BaseModal>

    </div>
  );
}