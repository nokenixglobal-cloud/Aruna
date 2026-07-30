//=========================================================
// apps\web\app\dashboard\(company)\assets\disposal\page.tsx
//=========================================================

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Trash2,
  AlertTriangle,
  CheckCircle,
  Clock,
  Boxes,
  DollarSign,
  Eye,
  Settings2Icon,
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";

/* ================= TYPES ================= */

type Disposal = {
  id: string;
  asset_id: string;
  tanggal_pengajuan: string;
  tanggal_eksekusi?: string;
  alasan?: string;
  nilai_buku: number;
  nilai_sisa: number;
  status: "pending" | "approved" | "rejected" | "executed";
};

/* ================= PAGE ================= */

export default function DisposalAsetPage() {
  const [data, setData] = useState<Disposal[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD ================= */

  useEffect(() => {
    async function load() {
      try {
        const res = await axios.get("/assets/disposals");
        setData(res.data?.data || res.data || []);
      } catch (err) {
        console.error("Load disposal error:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  /* ================= SUMMARY ================= */

  const summary = useMemo(() => {
    const total = data.length;
    const pending = data.filter(d => d.status === "pending").length;
    const approved = data.filter(d => d.status === "approved").length;
    const executed = data.filter(d => d.status === "executed").length;

    const nilaiSisa = data.reduce((acc, d) => acc + Number(d.nilai_sisa || 0), 0);

    return {
      total,
      pending,
      approved,
      executed,
      nilaiSisa,
    };
  }, [data]);

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Disposal Aset"
        subtitle="Penghapusan aset rusak, usang, atau tidak layak pakai"
        className="mt-8"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4 mt-6">
        <SummaryCard icon={Boxes} label="Total Disposal" value={summary.total} />
        <SummaryCard icon={AlertTriangle} label="Pending" value={summary.pending} accent="yellow" />
        <SummaryCard icon={CheckCircle} label="Approved" value={summary.approved} accent="emerald" />
        <SummaryCard icon={Trash2} label="Executed" value={summary.executed} accent="red" />
        <SummaryCard
          icon={DollarSign}
          label="Total Nilai Sisa"
          value={`Rp ${summary.nilaiSisa.toLocaleString("id-ID")}`}
          accent="indigo"
        />
      </div>

      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 ml-5">
          Daftar Disposal Aset
        </h2>

        <Link href="/dashboard/assets/disposal/tambah">
          <ActionButton
            icon={Settings2Icon}
            variant="secondary"
            className="w-44 justify-center"
          >
            Ajukan Disposal
          </ActionButton>
        </Link>
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard className="overflow-x-auto p-0">

        {loading ? (
          <div className="p-6 text-sm text-gray-500">
            Memuat data disposal...
          </div>
        ) : data.length === 0 ? (
          <EmptyState title="Belum ada data disposal aset" />
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100/70 dark:bg-white/10">
              <tr>
                <Th>No</Th>
                <Th>Tanggal</Th>
                <Th>Asset ID</Th>
                <Th>Alasan</Th>
                <Th>Nilai Buku</Th>
                <Th>Nilai Sisa</Th>
                <Th>Status</Th>
                <Th align="right">Aksi</Th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200/50 dark:divide-white/10">
              {data.map((d, i) => (
                <tr key={d.id} className="hover:bg-gray-50/60 dark:hover:bg-white/10 transition">

                  <Td>{i + 1}</Td>

                  <Td>
                    {d.tanggal_pengajuan
                      ? new Date(d.tanggal_pengajuan).toLocaleDateString("id-ID")
                      : "-"}
                  </Td>

                  <Td>{d.asset_id}</Td>

                  <Td>{d.alasan || "-"}</Td>

                  <Td>Rp {Number(d.nilai_buku || 0).toLocaleString("id-ID")}</Td>

                  <Td>Rp {Number(d.nilai_sisa || 0).toLocaleString("id-ID")}</Td>

                  <Td>
                    <Badge status={d.status} />
                  </Td>

                  <Td align="right">
                    <Link href={`/dashboard/assets/disposal/detail/${d.id}`}>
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

function Badge({ status }: { status: string }) {
  const map: any = {
    pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
    approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    rejected: "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200",
    executed: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  };

  const label: any = {
    pending: "Menunggu",
    approved: "Disetujui",
    rejected: "Ditolak",
    executed: "Dieksekusi",
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${map[status]}`}>
      {label[status] || status}
    </span>
  );
}