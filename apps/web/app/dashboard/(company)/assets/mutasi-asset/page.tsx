//============================================================
// apps\web\app\dashboard\(company)\assets\mutasi-asset\page.tsx
//============================================================

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  MapPin,
  User,
  Boxes,
  CheckCircle,
  Clock,
  Eye,
  Settings2Icon,
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";

/* ================= PAGE ================= */

export default function MutasiAssetPage() {
  const [mutasi, setMutasi] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    async function load() {
      try {
        const [mutasiRes, assetRes] = await Promise.all([
          axios.get("/assets/location-history"), 
          axios.get("/assets/company-assets"),
        ]);

        setMutasi(mutasiRes.data?.data || mutasiRes.data || []);
        setAssets(assetRes.data?.data || assetRes.data || []);
      } catch (err) {
        console.error("Load mutasi error:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  /* ================= SUMMARY ================= */

  const summary = useMemo(() => {
    const totalAset = assets.length;
    const totalMutasi = mutasi.length;

    let pindahLokasi = 0;
    let pindahPIC = 0;

    mutasi.forEach((m) => {
      if (m.tipe === "lokasi") pindahLokasi++;
      if (m.tipe === "pic") pindahPIC++;
    });

    const approved = mutasi.filter(m => m.status === "approved").length;
    const pending = mutasi.filter(m => m.status === "pending").length;

    return {
      totalAset,
      totalMutasi,
      pindahLokasi,
      pindahPIC,
      approved,
      pending,
    };
  }, [mutasi, assets]);

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Mutasi Aset"
        subtitle="Riwayat perpindahan aset berdasarkan lokasi dan PIC"
        className="mt-8"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4 mt-6">
        <SummaryCard icon={Boxes} label="Total Aset" value={summary.totalAset} />
        <SummaryCard icon={ArrowLeftRight} label="Total Mutasi" value={summary.totalMutasi} accent="blue" />
        <SummaryCard icon={MapPin} label="Pindah Lokasi" value={summary.pindahLokasi} accent="indigo" />
        <SummaryCard icon={User} label="Pindah PIC" value={summary.pindahPIC} accent="teal" />
        <SummaryCard icon={CheckCircle} label="Disetujui" value={summary.approved} accent="emerald" />
        <SummaryCard icon={Clock} label="Menunggu" value={summary.pending} accent="yellow" />
      </div>

      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 ml-5">
          Riwayat Mutasi Aset
        </h2>

        <Link href="/dashboard/assets/mutasi-asset/tambah">
          <ActionButton
            icon={Settings2Icon}
            variant="secondary"
            className="w-44 justify-center"
          >
            Tambah Mutasi
          </ActionButton>
        </Link>
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard className="overflow-x-auto p-0">

        {loading ? (
          <div className="p-6 text-sm text-gray-500">
            Memuat data mutasi...
          </div>
        ) : mutasi.length === 0 ? (
          <EmptyState title="Belum ada data mutasi aset" />
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100/70 dark:bg-white/10">
              <tr>
                <Th>No</Th>
                <Th>Tanggal</Th>
                <Th>Nama Aset</Th>
                <Th>Dari</Th>
                <Th>Ke</Th>
                <Th>Jenis Mutasi</Th>
                <Th>Status</Th>
                <Th align="right">Aksi</Th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200/50 dark:divide-white/10">
              {mutasi.map((m, i) => (
                <tr key={m.id} className="hover:bg-gray-50/60 dark:hover:bg-white/10 transition">

                  <Td>{i + 1}</Td>

                  <Td>
                    {m.tanggal_mulai
                      ? new Date(m.tanggal_mulai).toLocaleDateString("id-ID")
                      : "-"}
                  </Td>

                  <Td>{m.asset?.nama_aset || "-"}</Td>

                  <Td>{m.dari_lokasi?.name || m.dari_pic?.nama || "-"}</Td>

                  <Td>{m.ke_lokasi?.name || m.ke_pic?.nama || "-"}</Td>

                  <Td>
                    <Badge color="blue">
                      {m.tipe === "lokasi" ? "Pindah Lokasi" : "Pindah PIC"}
                    </Badge>
                  </Td>

                  <Td>
                    <Badge
                      color={
                        m.status === "approved"
                          ? "emerald"
                          : "yellow"
                      }
                    >
                      {m.status === "approved" ? "Disetujui" : "Menunggu"}
                    </Badge>
                  </Td>

                  <Td align="right">
                    <Link href={`/dashboard/assets/mutasi-aset/detail/${m.id}`}>
                      <ActionButton
                        icon={Eye}
                        variant="ghost"
                        size="sm"
                        className="!p-2 !rounded-lg"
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
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    yellow: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${map[color]}`}>
      {children}
    </span>
  );
}