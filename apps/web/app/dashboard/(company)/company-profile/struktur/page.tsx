//===================================================================
// D:\aruna\apps\web\app\dashboard\company-profile\struktur-organisasi\page.tsx
//===================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import { Building2, Layers, Users, ChevronDown, ChevronRight } from "lucide-react";

/* ================= TYPES ================= */

type Posisi = {
  id: string;
  jabatan: {
    name: string;
    level: number;
  };
  unit_usaha?: string | null;
  nama_karyawan?: string;
  no_hp?: string;
};

export default function StrukturOrganisasiProfilePage() {
  const [posisi, setPosisi] = useState<Posisi[]>([]);
  const [company, setCompany] = useState<any>(null);

  const [openUnit, setOpenUnit] = useState<Record<string, boolean>>({});

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        axios.get("/company-hrd/struktur-posisi"),
        axios.get("/core/company/me"),
      ]);

      setPosisi(pRes.data?.data || pRes.data || []);
      setCompany(cRes.data?.data || cRes.data || null);
    } catch (e) {
      console.error(e);
    }
  };

  /* ================= GROUP ================= */
  const grouped = useMemo(() => {
    return posisi.reduce((acc: any, item) => {
      const unit = item.unit_usaha || "PUSAT";
      if (!acc[unit]) acc[unit] = [];
      acc[unit].push(item);
      return acc;
    }, {});
  }, [posisi]);

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Struktur Organisasi"
        subtitle="Struktur organisasi perusahaan (ringkasan)"
        className="mt-8"
      />

      {/* SUMMARY */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <SummaryCard icon={Layers} label="Total Posisi" value={String(posisi.length)} />
        <SummaryCard icon={Users} label="Personel" value={String(posisi.length)} />
        <SummaryCard icon={Building2} label="Unit" value={String(Object.keys(grouped).length)} />
      </div>

      {/* LIST SIMPLE */}
      <div className="space-y-4">
        {Object.entries(grouped).map(([unit, items]: any) => {
          const isOpen = openUnit[unit];

          return (
            <GlassCard key={unit}>
              {/* HEADER */}
              <div
                onClick={() =>
                  setOpenUnit((prev) => ({ ...prev, [unit]: !prev[unit] }))
                }
                className="flex justify-between items-center cursor-pointer"
              >
                <h3 className="text-lg font-bold flex items-center gap-2">
                  {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  {unit === "PUSAT" ? company?.company_name || "Pusat" : unit}
                </h3>
                <span className="text-sm text-gray-500">{items.length} posisi</span>
              </div>

              {/* CONTENT */}
              {isOpen && (
                <div className="mt-4 divide-y">
                  {items.map((p: Posisi, i: number) => (
                    <div
                      key={p.id}
                      className="py-3 pl-4 border-l border-gray-200 dark:border-slate-700"
                    >
                      <div className="grid md:grid-cols-3 gap-3 text-sm">

                        <div>
                          <p className="font-semibold">
                            {i + 1}. {p.jabatan?.name}
                          </p>

                          <div className="mt-1 ml-5 text-sm">
                            <span className="text-gray-500">Nama: </span>
                            <span className="font-semibold">
                              {p.nama_karyawan ?? "Belum diisi"}
                            </span>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">Level</p>
                          <p className="font-medium">Level {p.jabatan?.level}</p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-gray-400">No HP</p>
                          <p className="font-semibold">
                            {p.no_hp ?? "Belum tersedia"}
                          </p>
                        </div>

                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}