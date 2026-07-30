//=============================================================
// apps\web\app\dashboard\(company)\assets\registration\page.tsx
//=============================================================

"use client";

import Link from "next/link";
import axios from "@/lib/axios";

import {
  Boxes,
  Wallet,
  CheckCircle,
  File,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchInput from "@/components/ui/forms/SearchInput";

type Asset = {
  id: string;
  nama_aset: string;
  kategori?: { name: string };
  location?: {
    id: string;
    name: string;
  };
  kondisi?: { name: string };
  status?: { name: string };
  tipe_aset: string;
  ownership_type?: string; 

  tanggal_perolehan?: string;
  tanggal_mulai_sewa?: string;
  tanggal_akhir_sewa?: string;

  nilai_perolehan: number;
};

export default function RegistrasiAssetPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [search, setSearch] = useState("");
  const [summary, setSummary] = useState({
    total: 0,
    nilai: 0,
    aktif: 0,
    nonaktif: 0,
  });

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    loadAssets();
  }, []);
  const loadAssets = async () => {
    try {
      const res = await axios.get("/assets/company-assets");
      const data = res.data?.data || res.data || [];
      setAssets(data);
      const total = data.length;
      const nilai = data.reduce(
        (sum: number, a: Asset) => sum + Number(a.nilai_perolehan || 0),
        0
      );
      const aktif = data.filter((a: Asset) => a.status?.name === "Aktif").length;
      const nonaktif = total - aktif;
      setSummary({
        total,
        nilai,
        aktif,
        nonaktif,
      });
    } catch (err) {
      console.error("LOAD ASSETS ERROR", err);
    }
  };

  const filteredAssets = assets.filter((a)=>
    a.nama_aset.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Registrasi Aset"
        subtitle="Penanggung jawab aset berdasarkan personel dan lokasi"
        className="mt-8"
        actions={
          <Link href="/dashboard/assets/registration/tambah">
            <ActionButton
              icon={File}
              variant="secondary"
              className="w-44 justify-center"
            >
              Aset & Fasilitas
            </ActionButton>
          </Link>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <SummaryCard
          icon={Boxes}
          label="Jumlah Aset"
          value={summary.total.toString()}
        />
        <SummaryCard
          icon={Wallet}
          label="Nilai Aset"
          value={`Rp ${summary.nilai.toLocaleString("id-ID")}`}
        />
        <SummaryCard
          icon={CheckCircle}
          label="Aset Aktif"
          value={summary.aktif.toString()}
        />
        <SummaryCard
          icon={Boxes}
          label="Aset Non Aktif"
          value={summary.nonaktif.toString()}
        />
      </div>

      {/* ================= LIST HEADER ================= */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 ml-5">
          Daftar Aset
        </h2>
<div className="w-96">
  <SearchInput
    value={search}
    onChange={(v)=>setSearch(String(v))}
    placeholder="Cari nama aset..."
  />
</div>       
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-gray-100/70 dark:bg-white/10">
            <tr>
              <Th>No</Th>
              <Th>Tanggal</Th>
              <Th>Nama Aset</Th>
              <Th>Kepemilikan</Th>
              <Th>Kategori</Th>
              <Th>Lokasi</Th>
              <Th>Kondisi</Th>
              <Th>Status</Th>
              <Th>Nilai</Th>
              <Th align="right">Aksi</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200/50 dark:divide-white/10">
            {assets.length === 0 && (
              <tr>
                <td colSpan={9} className="text-center py-10 text-gray-500">
                  Belum ada data aset
                </td>
              </tr>
            )}
            {filteredAssets.map((asset, i) => (
              <Row key={asset.id} asset={asset} index={i + 1} />
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}

/* ========================================================================= */
/* ROW                                                                       */
/* ========================================================================= */
function Row({ asset, index }: { asset: Asset; index: number }) {
  return (
    <tr className="hover:bg-gray-50/60 dark:hover:bg-white/10 transition">
      <Td>{index}</Td>
      <Td>
        {asset.tipe_aset === "sewa" ? (
          <>
            {new Date(asset.tanggal_mulai_sewa || "").toLocaleDateString("id-ID")}
            {" - "}
            {new Date(asset.tanggal_akhir_sewa || "").toLocaleDateString("id-ID")}
          </>
        ) : (
          new Date(asset.tanggal_perolehan || "").toLocaleDateString("id-ID")
        )}
      </Td>
      <Td className="font-medium">
        {asset.nama_aset}
      </Td>
      <Td>
        <Badge color={asset.ownership_type === "sewa" ? "yellow" : "green"}>
          {asset.ownership_type === "sewa" ? "Sewa" : "Milik"}
        </Badge>
      </Td>    
      <Td>
        {asset.kategori?.name || "-"}
      </Td>
      <Td>
        {asset.location?.name || "-"}
      </Td>
      <Td>
        <Badge color="green">
          {asset.kondisi?.name || "Baik"}
        </Badge>
      </Td>
      <Td>
        <Badge color="blue">
          {asset.status?.name || "Aktif"}
        </Badge>
      </Td>
      <Td>
        Rp {Number(asset.nilai_perolehan || 0).toLocaleString("id-ID")}
      </Td>
      <Td align="right">
        <ActionButtons id={asset.id} />
      </Td>
    </tr>
  );
}

/* ========================================================================= */
/* ACTION BUTTONS                                                            */
/* ========================================================================= */

function ActionButtons({ id }: { id: string }) {
  const handleDelete = async () => {
    const confirmDelete = confirm("Yakin ingin menghapus aset ini?");
    if (!confirmDelete) return;
    try {
      await axios.delete(`/assets/company-assets/${id}`);
      alert("Aset berhasil dihapus");
      window.location.reload();
    } catch (err) {
      console.error("DELETE ERROR", err);
      alert("Gagal menghapus aset");
    }
  };

  return (
    <div className="flex items-center justify-end gap-2">

      <Link href={`/dashboard/assets/registration/detail/${id}`}>
        <ActionButton
          icon={Eye}
          variant="ghost"
          size="sm"
          title="Detail"
          className="!p-2 !rounded-lg hover:!bg-gray-200/60 dark:hover:!bg-white/20"
        />
      </Link>

      <Link href={`/dashboard/assets/registration/edit/${id}`}>
        <ActionButton
          icon={Pencil}
          variant="ghost"
          size="sm"
          title="Edit"
          className="!p-2 !rounded-lg hover:!bg-gray-200/60 dark:hover:!bg-white/20"
        />
      </Link>

      <ActionButton
        icon={Trash2}
        variant="ghost"
        size="sm"
        title="Hapus"
        onClick={handleDelete}
        className="
          !p-2 !rounded-lg
          !text-red-500
          hover:!bg-red-100/60
          dark:hover:!bg-red-900/30
        "
      />

    </div>
  );
}

/* ========================================================================= */
/* TABLE HELPERS                                                             */
/* ========================================================================= */

function Th({ children, align = "left" }: any) {
  return (
    <th className={`px-4 py-3 font-semibold ${align === "right" ? "text-right" : ""}`}>
      {children}
    </th>
  );
}

function Td({ children, align = "left" }: any) {
  return (
    <td className={`px-4 py-3 ${align === "right" ? "text-right" : ""}`}>
      {children}
    </td>
  );
}
function Badge({ children, color }: any) {
  const map: any = {
    green: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    yellow: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
    gray: "bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${map[color]}`}>
      {children}
    </span>
  );
}