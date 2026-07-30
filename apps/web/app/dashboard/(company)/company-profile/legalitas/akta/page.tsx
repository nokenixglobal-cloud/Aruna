//=========================================================================
// apps\web\app\dashboard\(company)\company-profile\legalitas\akta\page.tsx
//=========================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Calendar,
  CheckCircle,
  Clock,
  Eye,
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";

/* ================= TYPES ================= */

type Akta = {
  id: string;
  nama: string;
  nomor: string;
  tanggal: string;
  jenis: "pendirian" | "perubahan";
  notaris?: string;
};

/* ================= PAGE ================= */

export default function AktaPage() {
  const [data, setData] = useState<Akta[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD ================= */

  useEffect(() => {
    async function load() {
      try {
        const res = await axios.get("/company/legalitas?jenis=akta");
        setData(res.data?.data || res.data || []);
      } catch (err) {
        console.error("Load akta error:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  /* ================= SORT ================= */

  const sorted = useMemo(() => {
    return [...data].sort(
      (a, b) =>
        new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()
    );
  }, [data]);

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Akta Pendirian & Perubahan"
        subtitle="Riwayat legal perusahaan dari awal hingga perubahan terakhir"
        className="mt-8"
      />

      {/* ================= TIMELINE ================= */}
      <GlassCard className="p-6">

        {loading ? (
          <div className="text-sm text-gray-500">
            Memuat data akta...
          </div>
        ) : sorted.length === 0 ? (
          <EmptyState title="Belum ada data akta" />
        ) : (
          <div className="relative border-l border-gray-200 dark:border-white/10 pl-6 space-y-6">

            {sorted.map((item, i) => (
              <div key={item.id} className="relative">

                {/* DOT */}
                <div className="absolute -left-[9px] top-2 w-4 h-4 rounded-full bg-blue-500 shadow" />

                <div className="p-5 rounded-2xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition">

                  {/* HEADER */}
                  <div className="flex items-center justify-between">

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <FileText size={14} />
                        <span>
                          {item.jenis === "pendirian"
                            ? "Akta Pendirian"
                            : "Akta Perubahan"}
                        </span>
                      </div>

                      <h3 className="font-semibold text-gray-800 dark:text-gray-200">
                        {item.nama}
                      </h3>
                    </div>

                    <Badge jenis={item.jenis} index={i} />
                  </div>

                  {/* BODY */}
                  <div className="mt-3 text-sm text-gray-500 space-y-1">
                    <div>No: {item.nomor}</div>
                    {item.notaris && <div>Notaris: {item.notaris}</div>}

                    <div className="flex items-center gap-1">
                      <Calendar size={14} />
                      {formatDate(item.tanggal)}
                    </div>
                  </div>

                  {/* ACTION */}
                  <div className="mt-4 flex justify-end">
                    <ActionButton
                      icon={Eye}
                      variant="ghost"
                      size="sm"
                      className="!p-2"
                    />
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

      </GlassCard>
    </div>
  );
}

/* ================= HELPERS ================= */

function Badge({ jenis, index }: any) {
  // yang paling atas = aktif
  const isLatest = index === 0;

  if (isLatest) {
    return (
      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
        Berlaku
      </span>
    );
  }

  return (
    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
      Riwayat
    </span>
  );
}

function formatDate(date?: string) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("id-ID");
}