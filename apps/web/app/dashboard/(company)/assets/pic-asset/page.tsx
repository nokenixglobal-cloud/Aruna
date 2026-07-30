//==========================================================
// apps\web\app\dashboard\(company)\assets\pic-asset\page.tsx
//==========================================================

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  User,
  Phone,
  MapPin,
  Boxes,
  Eye,
  Pencil,
  Trash2,
  User2Icon,
} from "lucide-react";
import axios from "@/lib/axios";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

/* ================= TYPES ================= */

type PICAsset = {
  id: string;

  manpower?: {
    nama: string;
    no_hp?: string;
    jabatan?: {
      name?: string;
    };
  };

  location?: {
    name?: string;
  };

  asset?: {
    jumlah?: number;
    satuan?: string;
  };
};

/* ================= PAGE ================= */

export default function PICAssetPage() {
  const [data, setData] = useState<PICAsset[]>([]);

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    async function load() {
      try {
        const res = await axios.get("/assets/assets-pic");
        const result = res.data?.data || res.data || [];
        setData(result);
      } catch (err) {
        console.error("Load PIC Asset error:", err);
      }
    }
    load();
  }, []);

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="PIC Asset"
        subtitle="Penanggung jawab aset berdasarkan personel dan lokasi"
        className="mt-8"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <SummaryCard icon={User} label="Total PIC" value={data.length} />
        <SummaryCard icon={Boxes} label="Total Aset" value="-" />
        <SummaryCard icon={MapPin} label="Lokasi Aktif" value="-" />
        <SummaryCard icon={Phone} label="Kontak Aktif" value="-" />
      </div>

      {/* ================= HEADER TABLE ================= */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 ml-5">
          Daftar PIC Aset
        </h2>
        <Link href="/dashboard/assets/pic-asset/serah-terima">
          <ActionButton
            icon={User2Icon}
            variant="secondary"
            className="w-44 justify-center"
          >
            Serah Terima Aset
          </ActionButton>
        </Link>
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-gray-100/70 dark:bg-white/10">
            <tr>
              <Th>No</Th>
              <Th>Nama PIC</Th>
              <Th>Jabatan</Th>
              <Th>Lokasi</Th>
              <Th>Jumlah Aset</Th>
              <Th>Kontak</Th>
              <Th align="right">Aksi</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200/50 dark:divide-white/10">
            {data.map((item, i) => (
              <Row
                key={item.id}
                id={item.id}
                no={i + 1}
                nama={item.manpower?.nama}
                jabatan={item.manpower?.jabatan?.name}
                lokasi={item.location?.name}
                jumlah_aset={`${item.asset?.jumlah ?? "-"} ${item.asset?.satuan ?? ""}`}
                kontak={item.manpower?.no_hp}
              />
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-10 text-gray-400">
                  Belum ada data PIC Asset
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}

/* ================= ROW ================= */
function Row({
  id,
  no,
  nama,
  jabatan,
  lokasi,
  jumlah_aset,
  kontak,
}: any) {
  return (
    <tr className="hover:bg-gray-50/60 dark:hover:bg-white/10 transition">
      <Td>{no}</Td>
      <Td>{nama || "-"}</Td>
      <Td>{jabatan || "-"}</Td>
      <Td>{lokasi || "-"}</Td>
      <Td>{jumlah_aset || 1}</Td>
      <Td>{kontak || "-"}</Td>
      <Td align="right">
        <ActionButtons id={id} />
      </Td>
    </tr>
  );
}

/* ================= ACTION BUTTONS ================= */

function ActionButtons({ id }: { id: string }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Link href={`/dashboard/assets/pic-asset/detail/${id}`}>
        <ActionButton
          icon={Eye}
          variant="ghost"
          size="sm"
          title="Detail"
          className="!p-2 !rounded-lg hover:!bg-gray-200/60 dark:hover:!bg-white/20"
        />
      </Link>
      <Link href={`/dashboard/assets/pic-asset/edit/${id}`}>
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
        onClick={async () => {
          if (!confirm("Yakin ingin menghapus PIC Asset ini?")) return;

          try {
            await axios.delete(`/assets/assets-pic/${id}`);
            window.location.reload();
          } catch (err) {
            console.error("Gagal hapus PIC Asset:", err);
            alert("Gagal menghapus data");
          }
        }}
        className="!p-2 !rounded-lg !text-red-500 hover:!bg-red-100/60 dark:hover:!bg-red-900/30"
      />
    </div>
  );
}

/* ================= TABLE HELPERS ================= */
function Th({ children, align = "left" }: any) {
  return (
    <th
      className={`px-4 py-3 font-semibold ${
        align === "right" ? "text-right" : ""
      }`}
    >
      {children}
    </th>
  );
}

function Td({ children, align = "left" }: any) {
  return (
    <td
      className={`px-4 py-3 ${
        align === "right" ? "text-right" : ""
      }`}
    >
      {children}
    </td>
  );
}