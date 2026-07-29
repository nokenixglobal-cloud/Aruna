//===================================================
// D:\aruna\apps\web\app\(public)\rfq-center\page.tsx
//===================================================

"use client";

import Link from "next/link";
import { PlusCircle, Search, Filter } from "lucide-react";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function RFQListPage() {
  const router = useRouter();

  return (
    <div className="space-y-8">

      {/* ================= HEADER ================= */}
      <div className="flex justify-between items-center">
        <PageHeader
          title="RFQ Center"
          subtitle="Kelola semua permintaan penawaran Anda"
          className="!mb-0"
        />

        <div className="flex items-center gap-3">
          <Link href="/rfq-center/create">
            <ActionButton variant="primary">
              <PlusCircle size={18} className="mr-2" />
              Buat RFQ Baru
            </ActionButton>
          </Link>

          <ActionButton variant="outline" onClick={() => router.back()}>
            ← Kembali
          </ActionButton>
        </div>
      </div>


      {/* ================= FILTER BAR ================= */}
      <GlassCard className="p-6">
        <div className="grid lg:grid-cols-3 gap-6">

          <div className="relative">
            <TextInput label="Cari RFQ" placeholder="Judul / ID RFQ..." />
            <Search size={16} className="absolute right-3 top-[38px] opacity-50" />
          </div>

          <SelectDropdown
            label="Status"
            options={[
              { label: "Semua", value: "all" },
              { label: "Penawaran", value: "penawaran" },
              { label: "Negosiasi", value: "negosiasi" },
              { label: "Kontrak", value: "kontrak" },
              { label: "Pelaksanaan", value: "pelaksanaan" },
              { label: "Selesai", value: "selesai" },
            ]}
          />

          <SelectDropdown
            label="Jenis Pengadaan"
            options={[
              { label: "Semua", value: "all" },
              { label: "Barang", value: "barang" },
              { label: "Jasa", value: "jasa" },
              { label: "Kombinasi", value: "both" },
            ]}
          />

        </div>
      </GlassCard>

      {/* ================= RFQ LIST ================= */}
      <div className="space-y-4">

      {[1, 2, 3].map((id) => (
        <Link key={id} href={`/rfq-center/${id}`}>
          <div
            className="
              group p-6 rounded-2xl transition-all cursor-pointer
              bg-white/70 dark:bg-white/5
              backdrop-blur-xl
              border border-slate-200/70 dark:border-white/10
              hover:shadow-lg hover:-translate-y-[2px]
              dark:hover:bg-white/10
            "
          >
            {/* HEADER */}
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white group-hover:text-emerald-600 transition">
                  Pengadaan Signboard Proyek {id}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  RFQ-2026-00{id} • Dibuat 12 Jan 2026
                </p>
              </div>

              <span className="
                px-3 py-1 text-xs font-semibold rounded-full
                bg-emerald-100 text-emerald-700
                dark:bg-emerald-900/30 dark:text-emerald-400
              ">
                Penawaran
              </span>
            </div>

            {/* DETAIL GRID */}
            <div className="mt-5 grid grid-cols-3 gap-4 text-sm">

              <div>
                <p className="text-slate-400 text-xs">Jenis Pengadaan</p>
                <p className="font-semibold text-blue-600 dark:text-blue-400">
                  Barang & Jasa
                </p>
              </div>

              <div>
                <p className="text-slate-400 text-xs">Supplier Diundang</p>
                <p className="font-semibold text-purple-600 dark:text-purple-400">
                  5 Supplier
                </p>
              </div>

              <div>
                <p className="text-slate-400 text-xs">Deadline Penawaran</p>
                <p className="font-semibold text-rose-600 dark:text-rose-400">
                  20 Jan 2026
                </p>
              </div>

            </div>

            {/* FOOTER META */}
            <div className="mt-6 pt-4 border-t border-slate-200/70 dark:border-white/10 flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Metode: Tender</span>
              <span>Lokasi: Sorong</span>
            </div>

          </div>
        </Link>
      ))}


      </div>

    </div>
  );
}
