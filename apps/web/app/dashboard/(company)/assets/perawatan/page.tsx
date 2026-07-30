//==========================================================
// apps\web\app\dashboard\(company)\assets\perawatan\page.tsx
//==========================================================

"use client";

import Link from "next/link";
import {
  Wrench,
  CalendarClock,
  AlertTriangle,
  CheckCircle,
  Timer,
  Boxes,
  Plus,
  Eye,
  Settings2,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function PerawatanAsetPage() {
  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Perawatan Aset"
        subtitle="Monitoring jadwal, status, dan histori perawatan aset"
        className="mt-8"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4 mt-6">
        <SummaryCard icon={Boxes} label="Total Aset" value="128" />
        <SummaryCard icon={CalendarClock} label="Terjadwal" value="22" accent="blue" />
        <SummaryCard icon={Wrench} label="Sedang Dirawat" value="7" accent="yellow" />
        <SummaryCard icon={AlertTriangle} label="Overdue" value="4" accent="red" />
        <SummaryCard icon={CheckCircle} label="Selesai" value="91" accent="emerald" />
        <SummaryCard icon={Timer} label="Rata-rata Durasi" value="3 Hari" accent="indigo" />
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 ml-5">
          Jadwal & Aktivitas Perawatan
        </h2>

        <Link href="/dashboard/aset-fasilitas/perawatan/tambah">
          <ActionButton
            icon={Settings2}
            variant="secondary"
            className="w-44 justify-center"
          >
            Jadwalkan Perawatan
          </ActionButton>
        </Link>

      </div>

      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-gray-100/70 dark:bg-white/10">
            <tr>
              <Th>No</Th>
              <Th>Nama Aset</Th>
              <Th>Jenis</Th>
              <Th>Jadwal</Th>
              <Th>Status</Th>
              <Th>PIC</Th>
              <Th>Durasi</Th>
              <Th align="right">Aksi</Th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200/50 dark:divide-white/10">
            <Row no={1} />
            <Row no={2} />
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}

/* ================= ROW ================= */

function Row({ no }: { no: number }) {
  return (
    <tr className="hover:bg-gray-50/60 dark:hover:bg-white/10 transition">
      <Td>{no}</Td>
      <Td>AC Ruang Server</Td>
      <Td>Preventive</Td>
      <Td>12 Feb 2025</Td>
      <Td><Badge color="yellow">Sedang Dirawat</Badge></Td>
      <Td>Teknisi Internal</Td>
      <Td>2 Hari</Td>
      <Td align="right">
        <Link href="#">
          <ActionButton
            icon={Eye}
            variant="ghost"
            size="sm"
            title="Detail"
            className="!p-2 !rounded-lg hover:!bg-gray-200/60 dark:hover:!bg-white/20"
          />
        </Link>
      </Td>
    </tr>
  );
}

/* ================= HELPERS ================= */

function Th({ children, align = "left" }: any) {
  return <th className={`px-4 py-3 font-semibold ${align === "right" ? "text-right" : ""}`}>{children}</th>;
}

function Td({ children, align = "left" }: any) {
  return <td className={`px-4 py-3 ${align === "right" ? "text-right" : ""}`}>{children}</td>;
}

function Badge({ children, color }: any) {
  const map: any = {
    yellow: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
    red: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  };
  return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${map[color]}`}>{children}</span>;
}
