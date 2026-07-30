//========================================================================================
// apps\web\app\dashboard\(company)\company-profile\pengaturan\profil-perusahaan\page.tsx
//========================================================================================


"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import ActionButton from "@/components/ui/buttons/ActionButton";

import { LocateFixedIcon, File } from "lucide-react";

export default function ProfilPerusahaanPage() {
  const [company, setCompany] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "");

  const loadCompany = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/core/company/me`,
        { credentials: "include" }
      );
      const json = await res.json();
      setCompany(json.data);
    } catch (err) {
      console.error("Load company error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompany();
  }, []);

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Profil Perusahaan"
        subtitle="Company Identity Overview"
        icon={<LocateFixedIcon size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= LOADING ================= */}
      {loading && (
        <div className="text-center py-10 text-gray-500 animate-pulse">
          Memuat data perusahaan...
        </div>
      )}

      {/* ================= EMPTY ================= */}
      {!loading && !company && (
        <GlassCard>
          <div className="text-center py-10 space-y-4">
            <p className="text-lg font-semibold text-gray-600 dark:text-gray-300">
              Data Perusahaan Belum Tersedia
            </p>

            <ActionButton
              icon={File}
              variant="secondary"
              className="w-56 justify-center"
            >
              Lengkapi Profil Perusahaan
            </ActionButton>
          </div>
        </GlassCard>
      )}

      {/* ================= CONTENT ================= */}
      {!loading && company && (
        <GlassCard>
          <SectionTitle title="Identitas Perusahaan" />

          <div className="flex flex-col items-center text-center space-y-6">

            {/* LOGO */}
            <div className="w-24 h-24 rounded-xl overflow-hidden border bg-gray-100 dark:bg-white/10">
              {company.company_logo ? (
                <img
                  src={`${API_BASE}/uploads/company-logo/${company.company_logo}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                  No Logo
                </div>
              )}
            </div>

            {/* NAMA */}
            <div>
              <p className="text-xl font-bold text-gray-800 dark:text-gray-200">
                {company.company_type_kode} {company.company_name}
              </p>

              {company.tagline && (
                <p className="text-sm italic text-gray-500">
                  {company.tagline}
                </p>
              )}
            </div>

            {/* ALAMAT */}
            <div className="text-sm text-gray-600 space-y-1">
              <p>{company.company_address || "-"}</p>
              <p>
                {company.desa_name || "-"} •{" "}
                {company.kecamatan_name || "-"} •{" "}
                {company.kabupaten_name || "-"} •{" "}
                {company.provinsi_name || "-"}
              </p>
            </div>

            {/* KONTAK */}
            <div className="text-sm text-gray-600">
              {company.company_email || "-"} &nbsp;|&nbsp;{" "}
              {company.no_telp || "-"}
            </div>

          </div>

          {/* ================= UNIT USAHA ================= */}
          <div className="mt-10 space-y-6">
            <SectionTitle title="Unit Usaha" />

            {company.units?.length > 0 ? (
              Object.entries(
                company.units.reduce((acc: any, unit: any) => {
                  unit.bidang_usaha?.forEach((b: any) => {
                    const key = b.nama || "Lainnya";
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(unit);
                  });
                  return acc;
                }, {})
              ).map(([bidang, units]: any) => (
                <div key={bidang} className="space-y-3">

                  <p className="font-semibold text-teal-600 text-sm">
                    {bidang}
                  </p>

                  {units.map((u: any) => (
                    <div
                      key={u.unit_uuid}
                      className="border rounded-lg p-3 bg-white/50 dark:bg-white/5"
                    >
                      <p className="font-semibold">
                        {u.unit_name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {u.unit_address || "-"}
                      </p>
                    </div>
                  ))}
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">
                Belum ada unit usaha.
              </p>
            )}
          </div>

          {/* ================= ACTION ================= */}
          <div className="pt-8 flex justify-center">
            <ActionButton
              icon={File}
              variant="secondary"
              className="w-48 justify-center"
            >
              Edit Profil
            </ActionButton>
          </div>

        </GlassCard>
      )}
    </div>
  );
}