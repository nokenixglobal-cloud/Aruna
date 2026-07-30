//===============================================================
// apps\web\app\dashboard\(company)\assets\kondisi-lokasi\page.tsx
//===============================================================

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  MapPin,
  Wrench,
  CheckCircle,
  AlertTriangle,
  Boxes,
  Layers,
  Eye,
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";

/* ================= PAGE ================= */

export default function KondisiLokasiAsetPage() {
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    async function load() {
      try {
        const res = await axios.get("/assets/company-assets");
        const data = res.data?.data || res.data || [];
        setAssets(data);
      } catch (err) {
        console.error("Load assets error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  /* ================= SUMMARY ================= */

  const summary = useMemo(() => {
    const total = assets.length;

    const baik = assets.filter(a => a.kondisi?.name === "Baik").length;
    const perawatan = assets.filter(a => a.kondisi?.name === "Perlu Perawatan").length;
    const rusak = assets.filter(a => a.kondisi?.name === "Rusak Berat").length;

    const lokasi = new Set(assets.map(a => a.location?.name)).size;
    const kategori = new Set(assets.map(a => a.kategori?.name)).size;

    return { total, baik, perawatan, rusak, lokasi, kategori };
  }, [assets]);

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Kondisi & Lokasi Aset"
        subtitle="Pemantauan kondisi fisik dan lokasi penempatan aset"
        className="mt-8"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4 mt-6">
        <SummaryCard icon={Boxes} label="Total Aset" value={summary.total} />
        <SummaryCard icon={CheckCircle} label="Kondisi Baik" value={summary.baik} accent="emerald" />
        <SummaryCard icon={Wrench} label="Perlu Perawatan" value={summary.perawatan} accent="yellow" />
        <SummaryCard icon={AlertTriangle} label="Rusak Berat" value={summary.rusak} accent="red" />
        <SummaryCard icon={MapPin} label="Lokasi Aktif" value={summary.lokasi} accent="blue" />
        <SummaryCard icon={Layers} label="Kategori Aset" value={summary.kategori} accent="indigo" />
      </div>

      {/* ================= HEADER TABLE ================= */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 ml-5">
          Daftar Aset Berdasarkan Kondisi & Lokasi
        </h2>

        <Link href="/dashboard/assets/kondisi-lokasi/mutasi">
          <ActionButton
            icon={MapPin}
            variant="secondary"
            className="w-44 justify-center"
          >
            Mutasi Lokasi
          </ActionButton>
        </Link>
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard className="overflow-x-auto p-0">

        {loading ? (
          <div className="p-6 text-sm text-gray-500">
            Memuat data aset...
          </div>
        ) : assets.length === 0 ? (
          <EmptyState title="Belum ada data aset" />
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100/70 dark:bg-white/10">
              <tr>
                <Th>No</Th>
                <Th>Nama Aset</Th>
                <Th>Kategori</Th>
                <Th>Kondisi</Th>
                <Th>Lokasi</Th>
                <Th>Status</Th>
                <Th align="right">Aksi</Th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200/50 dark:divide-white/10">
              {assets.map((a, i) => (
                <tr key={a.id} className="hover:bg-gray-50/60 dark:hover:bg-white/10 transition">
                  <Td>{i + 1}</Td>
                  <Td>{a.nama_aset}</Td>
                  <Td>{a.kategori?.name || "-"}</Td>

                  <Td>
                    <Badge
                      color={
                        a.kondisi?.name === "Baik"
                          ? "green"
                          : a.kondisi?.name === "Perlu Perawatan"
                          ? "yellow"
                          : "red"
                      }
                    >
                      {a.kondisi?.name || "-"}
                    </Badge>
                  </Td>

                  <Td>{a.location?.name || "-"}</Td>

                  <Td>
                    <Badge color="blue">
                      {a.status?.name || "-"}
                    </Badge>
                  </Td>

                  <Td align="right">
                    <Link href={`/dashboard/assets/registration/detail/${a.id}`}>
                      <ActionButton
                        icon={Eye}
                        variant="ghost"
                        size="sm"
                        className="!p-2 !rounded-lg hover:!bg-gray-200/60 dark:hover:!bg-white/20"
                      />
                    </Link>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </GlassCard>
    </div>
  );
}

/* ================= HELPERS ================= */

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
    yellow: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
    red: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${map[color]}`}>
      {children}
    </span>
  );
}