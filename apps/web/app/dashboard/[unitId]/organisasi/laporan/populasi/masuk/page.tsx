//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\populasi\masuk\page.tsx
//=================================================================================

"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchInput from "@/components/ui/forms/SearchInput";
import StatusPill from "@/components/ui/common/StatusPill";

type Row = {
  id: number;
  tanggal: string;
  jenis: string;
  sumber: string;
  jumlah: number;
  kandang: string;
  status: "Aktif" | "Pending";
};

export default function PopulasiMasukPage() {
  const router = useRouter();     
  const params = useParams();
  const unitId = params?.unitId as string;

  const [keyword, setKeyword] = useState("");

  const rows: Row[] = [
    {
      id: 1,
      tanggal: "2026-04-20",
      jenis: "Sapi Bali",
      sumber: "Pembelian",
      jumlah: 12,
      kandang: "Blok A",
      status: "Aktif",
    },
    {
      id: 2,
      tanggal: "2026-04-18",
      jenis: "Kambing Etawa",
      sumber: "Transfer",
      jumlah: 8,
      kandang: "Blok B",
      status: "Pending",
    },
    {
      id: 3,
      tanggal: "2026-04-15",
      jenis: "Ayam Petelur",
      sumber: "Pembelian",
      jumlah: 150,
      kandang: "Blok C",
      status: "Aktif",
    },
  ];

  const filtered = useMemo(() => {
    return rows.filter((item) =>
      `${item.jenis} ${item.sumber} ${item.kandang}`
        .toLowerCase()
        .includes(keyword.toLowerCase())
    );
  }, [keyword]);

  if (!unitId) return null;

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Populasi Masuk"
        subtitle="Kelola data ternak masuk"
        icon={<ArrowDownToLine size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <SummaryCard icon={ArrowDownToLine} label="Transaksi" value="3" />
        <SummaryCard icon={Plus} label="Total Masuk" value="170 Ekor" />
        <SummaryCard icon={Search} label="Aktif" value="2 Data" />
      </div>

      <GlassCard className="p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="w-full md:max-w-sm">
            <SearchInput
              placeholder="Cari ternak masuk..."
              value={keyword}
              onChange={(e: any) => setKeyword(e.target.value)}
            />
          </div>

          <ActionButton
            href={`/dashboard/${unitId}/organisasi/populasi/masuk/create`}
            icon={Plus}
            label="Tambah Data"
            variant="primary"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-3">Tanggal</th>
                <th className="py-3">Jenis</th>
                <th className="py-3">Sumber</th>
                <th className="py-3">Jumlah</th>
                <th className="py-3">Kandang</th>
                <th className="py-3">Status</th>
                <th className="py-3 text-right">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-b last:border-0">
                  <td className="py-3">{row.tanggal}</td>
                  <td className="py-3">{row.jenis}</td>
                  <td className="py-3">{row.sumber}</td>
                  <td className="py-3">{row.jumlah}</td>
                  <td className="py-3">{row.kandang}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={row.status === "Aktif" ? "green" : "yellow"}
                    />
                  </td>
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      <button className="p-2 rounded-lg hover:bg-gray-100">
                        <Pencil size={16} />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-gray-100">
                        <Trash2 size={16} />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-gray-100">
                        <MoreHorizontal size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}