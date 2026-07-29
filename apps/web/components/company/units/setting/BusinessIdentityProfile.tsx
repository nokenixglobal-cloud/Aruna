//=============================================================================
// D:\aruna\apps\web\components\company\units\setting\BusinessIdentityProfile.tsx
//=============================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, ArrowLeft } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ================= TYPES ================= */

export type BusinessProfile = {
  id: string;
  name: string;
  tagline?: string;
  sector_name?: string;
  logo_url?: string | null;
  description?: string;
  jam_buka?: string;
  jam_tutup?: string;
  alamat_detail?: string;
  provinsi_name?: string;
  kabupaten_name?: string;
  kecamatan_name?: string;
  desa_name?: string;
  telepon?: string;
  email?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
};

type Props = {
  entityLabel: string;
  updateUrl: string;
  fetchUrl: string;
  backUrl: string;
  uploadLogoUrl: string;
};

export default function BusinessIdentityProfile({
  entityLabel,
  fetchUrl,
  backUrl,
}: Props) {
  const router = useRouter();
  const [data, setData] = useState<BusinessProfile | null>(null);

  useEffect(() => {
    fetch(fetchUrl, { credentials: "include", cache: "no-store" })
      .then(res => res.json())
      .then(json => {
        const d = json.data ?? json;
        setData(d);
      });
  }, [fetchUrl]);

  if (!data) return <EmptyState title="Memuat data identitas..." />;

  return (
    <div className="space-y-6 pb-24">
      {/* HEADER */}
      <PageHeader
        title={`Identitas ${entityLabel}`}
        subtitle="Informasi utama unit usaha"
        icon={<Building2 size={28} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={<ArrowLeft size={18} />}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= 2 CARD ================= */}
      <div className="grid md:grid-cols-2 gap-6 items-stretch">
        
        {/* ================= LEFT: BRAND ================= */}
        <GlassCard className="p-10 rounded-3xl flex flex-col items-center text-center space-y-5">
          
          {/* LOGO */}
          <div className="w-32 h-32 rounded-3xl overflow-hidden border shadow-sm bg-white">
            {data.logo_url ? (
              <img
                src={data.logo_url}
                alt="logo"
                className="w-full h-full object-contain p-4"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                No Logo
              </div>
            )}
          </div>

          {/* NAME */}
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {data.name}
            </h2>

            {data.tagline && (
              <p className="text-sm text-muted-foreground mt-1">
                {data.tagline}
              </p>
            )}
          </div>

          {/* BADGES */}
          <div className="flex flex-wrap justify-center gap-2">
            {data.sector_name && (
              <span className="px-3 py-1 text-xs rounded-full bg-primary/10 text-primary font-medium">
                {data.sector_name}
              </span>
            )}

            {(data.jam_buka || data.jam_tutup) && (
              <span className="px-3 py-1 text-xs rounded-full bg-muted">
                🕒 {data.jam_buka?.slice(0, 5)} - {data.jam_tutup?.slice(0, 5)}
              </span>
            )}
          </div>

          {/* DESCRIPTION */}
          {data.description && (
            <p className="text-sm text-muted-foreground leading-relaxed pt-3 border-t">
              {data.description}
            </p>
          )}
        </GlassCard>

        {/* ================= RIGHT: DETAIL ================= */}
        <GlassCard className="p-10 rounded-3xl space-y-6">

          {/* CONTACT */}
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase mb-3">
              Kontak
            </h3>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Telepon</p>
                <p className="font-medium">{data.telepon || "-"}</p>
              </div>

              <div>
                <p className="text-muted-foreground">Email</p>
                <p className="font-medium">{data.email || "-"}</p>
              </div>
            </div>
          </div>

          {/* SOSIAL */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">
              Media Sosial
            </h3>

            <div className="flex flex-wrap gap-2">
              {data.facebook && (
                <span className="px-3 py-1 text-xs bg-blue-100 rounded-full">
                  FB: {data.facebook}
                </span>
              )}
              {data.instagram && (
                <span className="px-3 py-1 text-xs bg-pink-100 rounded-full">
                  IG: {data.instagram}
                </span>
              )}
              {data.tiktok && (
                <span className="px-3 py-1 text-xs bg-gray-200 rounded-full">
                  TT: {data.tiktok}
                </span>
              )}

              {!data.facebook && !data.instagram && !data.tiktok && (
                <span className="text-sm text-muted-foreground">-</span>
              )}
            </div>
          </div>

          {/* ADDRESS */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">
              Alamat
            </h3>

            <div className="text-sm space-y-2">
              <p className="font-medium">{data.alamat_detail || "-"}</p>

              <p className="text-muted-foreground">
                {data.desa_name || "-"} • {data.kecamatan_name || "-"} •{" "}
                {data.kabupaten_name || "-"} • {data.provinsi_name || "-"}
              </p>
            </div>
          </div>

        </GlassCard>
      </div>
    </div>
  );
}