//===================================================================
// apps\web\app\dashboard\(company)\company-profile\aset-fasilitas\page.tsx
//===================================================================

"use client";

import { useEffect, useState, useMemo } from "react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import { Boxes, Wallet, CheckCircle, Layers, ChevronDown, ChevronRight } from "lucide-react";

export default function CompanyAssetProfilePage() {
  const [assets, setAssets] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    total: 0,
    nilai: 0,
    aktif: 0,
    nonaktif: 0,
  });

  const [openKategori, setOpenKategori] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    try {
      const res = await axios.get("/assets/company-assets");
      const data = res.data?.data || res.data || [];
      setAssets(data);

      const total = data.length;
      const nilai = data.reduce((sum: number, a: any) => sum + Number(a.nilai_perolehan || 0), 0);
      const aktif = data.filter((a: any) => a.status?.name === "Aktif").length;
      const nonaktif = total - aktif;

      setSummary({ total, nilai, aktif, nonaktif });
    } catch (err) {
      console.error(err);
    }
  };

  /* GROUP BY KATEGORI */
  const grouped = useMemo(() => {
    return assets.reduce((acc: any, a) => {
      const key = a.kategori?.name || "Lainnya";
      if (!acc[key]) acc[key] = [];
      acc[key].push(a);
      return acc;
    }, {});
  }, [assets]);

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Aset & Fasilitas"
        subtitle="Ringkasan aset dan fasilitas perusahaan"
        className="mt-8"
      />

      {/* SUMMARY */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard icon={Boxes} label="Total Aset" value={summary.total.toString()} />
        <SummaryCard icon={Wallet} label="Nilai Aset" value={`Rp ${summary.nilai.toLocaleString("id-ID")}`} />
        <SummaryCard icon={CheckCircle} label="Aset Aktif" value={summary.aktif.toString()} />
        <SummaryCard icon={Layers} label="Non Aktif" value={summary.nonaktif.toString()} />
      </div>

      {/* COLLAPSIBLE LIST */}
      <div className="space-y-4">
        {Object.entries(grouped).map(([kategori, list]: any) => {
          const isOpen = openKategori[kategori];

          return (
            <GlassCard key={kategori}>
              {/* HEADER */}
              <div
                onClick={() =>
                  setOpenKategori((prev) => ({
                    ...prev,
                    [kategori]: !prev[kategori],
                  }))
                }
                className="flex items-center justify-between cursor-pointer"
              >
                <h3 className="text-lg font-bold flex items-center gap-2">
                  {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  {kategori}
                </h3>

                <span className="text-sm text-gray-500">
                  {list.length} aset
                </span>
              </div>

              {/* CONTENT */}
              {isOpen && (
                <div className="mt-4 divide-y">
                  {list.map((a: any, index: number) => (
                    <div
                      key={a.id}
                      className="py-3 pl-4 border-l border-gray-200 dark:border-slate-700"
                    >
                      <div className="grid md:grid-cols-3 gap-3 text-sm">

                        <div>
                          <p className="font-semibold">
                            {index + 1}. {a.nama_aset}
                          </p>
                          <div className="mt-1 ml-5 text-sm">
                            <span className="text-gray-500">Lokasi : </span>
                            <span className="font-semibold">
                              {a.location?.name || "-"}
                            </span>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">Status</p>
                          <p>{a.status?.name || "-"}</p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-gray-400">Nilai</p>
                          <p className="font-semibold">
                            Rp {Number(a.nilai_perolehan || 0).toLocaleString("id-ID")}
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
