//=========================================================
// apps\web\app\dashboard\(company)\company-profile\page.tsx
//=========================================================

"use client";

import { useEffect, useState } from "react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import { Building2, Layers3, Boxes, Users } from "lucide-react";

export default function CompanyProfileDashboard() {
  const [company, setCompany] = useState<any>(null);
  const [units, setUnits] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [posisi, setPosisi] = useState<any[]>([]);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const [cRes, aRes, pRes] = await Promise.all([
        axios.get("/core/company/me"),
        axios.get("/assets/company-assets"),
        axios.get("/company-hrd/struktur-posisi"),
      ]);

      const cData = cRes.data?.data || cRes.data || null;
      const aData = aRes.data?.data || aRes.data || [];
      const pData = pRes.data?.data || pRes.data || [];

      setCompany(cData);
      setUnits(cData?.units || []);
      setAssets(aData);
      setPosisi(pData);
    } catch (e) {
      console.error(e);
    }
  };

  const totalAset = assets.reduce(
    (sum, a) => sum + Number(a.nilai_perolehan || 0),
    0
  );

  return (
    <div className="px-3 pb-24 space-y-6">

      <PageHeader
        title="Company Profile"
        subtitle="Ringkasan profil dan kekuatan perusahaan"
        className="mt-4"
      />

      {/* SUMMARY */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          icon={Building2}
          label="Perusahaan"
          value={company?.company_name || "-"}
        />
        <SummaryCard
          icon={Layers3}
          label="Unit Usaha"
          value={String(units.length)}
        />
        <SummaryCard
          icon={Boxes}
          label="Total Aset"
          value={`Rp ${totalAset.toLocaleString("id-ID")}`}
        />
        <SummaryCard
          icon={Users}
          label="Struktur"
          value={String(posisi.length)}
        />
      </div>

      {/* QUICK VIEW */}
      <div className="grid md:grid-cols-2 gap-4">

        {/* UNIT USAHA */}
        <GlassCard>
          <h3 className="font-semibold mb-3">Unit Usaha</h3>
          <div className="space-y-2 text-sm">
            {units.slice(0, 5).map((u: any, i: number) => (
              <div key={u.unit_uuid} className="flex justify-between">
                <span>{i + 1}. {u.unit_name}</span>
                <span className="text-gray-500">
                  {u.is_active ? "Aktif" : "Nonaktif"}
                </span>
              </div>
            ))}
            {units.length === 0 && (
              <p className="text-gray-400">Belum ada unit usaha</p>
            )}
          </div>
        </GlassCard>

        {/* ASET */}
        <GlassCard>
          <h3 className="font-semibold mb-3">Aset & Fasilitas</h3>
          <div className="space-y-2 text-sm">
            {assets.slice(0, 5).map((a: any, i: number) => (
              <div key={a.id} className="flex justify-between">
                <span>{i + 1}. {a.nama_aset}</span>
                <span className="text-gray-500">
                  Rp {Number(a.nilai_perolehan || 0).toLocaleString("id-ID")}
                </span>
              </div>
            ))}
            {assets.length === 0 && (
              <p className="text-gray-400">Belum ada aset</p>
            )}
          </div>
        </GlassCard>

        {/* STRUKTUR */}
        <GlassCard>
          <h3 className="font-semibold mb-3">Struktur Organisasi</h3>
          <div className="space-y-2 text-sm">
            {posisi.slice(0, 5).map((p: any, i: number) => (
              <div key={p.id} className="flex justify-between">
                <span>{i + 1}. {p.jabatan?.name}</span>
                <span className="text-gray-500">
                  Level {p.jabatan?.level}
                </span>
              </div>
            ))}
            {posisi.length === 0 && (
              <p className="text-gray-400">Belum ada struktur</p>
            )}
          </div>
        </GlassCard>

        {/* INFO PERUSAHAAN */}
        <GlassCard>
          <h3 className="font-semibold mb-3">Informasi Perusahaan</h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-500">Nama: </span>
              <span className="font-semibold">{company?.company_name || "-"}</span>
            </div>
            <div>
              <span className="text-gray-500">Jenis: </span>
              <span className="font-semibold">{company?.company_type || "-"}</span>
            </div>
          </div>
        </GlassCard>

      </div>

    </div>
  );
}