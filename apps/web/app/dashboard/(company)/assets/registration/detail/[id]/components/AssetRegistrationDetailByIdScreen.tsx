//====================================================================
// apps\web\app\dashboard\(company)\assets\registration\detail\[id]\page.tsx
//====================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Package, ArrowLeft, Pencil } from "lucide-react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import SmartImage from "@/components/ui/common/SmartImage";
import EmptyState from "@/components/ui/common/EmptyState";

/* ===================================================== */
/* TYPES */
/* ===================================================== */

type AssetDetail = {
  id: string;
  nama_aset: string;

  tipe_aset?: "milik" | "sewa";
  ownership_type?: "milik" | "sewa";

  tanggal_perolehan?: string;
  tanggal_mulai_sewa?: string;
  tanggal_akhir_sewa?: string;

  jumlah?: number;
  satuan?: string;

  nilai_perolehan?: number | string;
  masa_manfaat?: number;
  nilai_residu?: number | string;

  kategori?: {
    id: string;
    name: string;
  };

  kondisi?: {
    id: string;
    name: string;
  };

  status?: {
    id: string;
    name: string;
  };

  location?: {
    id: string;
    name: string;
  };

pic_manpower?: {
  id: string;
  nama?: string;
  email?: string;
  no_hp?: string;

  penempatan_type?: "company" | "unit";

  jabatan?: {
    id: string;
    name: string;
  };

  unit_usaha?: {
    id: string;
    name: string;
  } | null;
};

  foto?: string[];
  dokumen?: string[];

  created_at?: string;
};

/* ===================================================== */
/* HELPERS */
/* ===================================================== */

function formatRupiah(val?: number | string) {
  if (val === undefined || val === null || val === "") return "-";
  return "Rp " + Number(val).toLocaleString("id-ID");
}

function formatDate(val?: string) {
  if (!val) return "-";
  const date = new Date(val);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("id-ID");
}

function assetFileUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  const origin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api\/?$/, "");
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

/* ===================================================== */
/* PAGE */
/* ===================================================== */

export default function Page() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [asset, setAsset] = useState<AssetDetail | null>(null);
  const isRental = (asset?.tipe_aset ?? asset?.ownership_type) === "sewa";

  /* ===================================================== */
  /* LOAD DATA */
  /* ===================================================== */

  useEffect(() => {
    async function load() {
      try {
        const res = await axios.get(`/assets/company-assets/${id}`);
        const data = res.data?.data || res.data;
        setAsset(data);
      } catch (err) {
        console.error("Load asset detail error:", err);
      } finally {
        setLoading(false);
      }
    }

    if (id) load();
  }, [id]);

  if (loading) {
    return (
      <div className="px-2 py-8">
        <EmptyState title="Memuat detail aset" description="Informasi aset sedang disiapkan." variant="compact" />
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="px-2 py-8">
        <EmptyState
          title="Aset tidak ditemukan"
          description="Aset mungkin sudah dihapus atau tidak termasuk company yang sedang aktif."
          action={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/dashboard/assets/registration")}>Kembali ke Daftar Aset</ActionButton>}
        />
      </div>
    );
  }

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ===================================================== */}
      {/* HEADER */}
      {/* ===================================================== */}

      <PageHeader
        title="Detail Aset"
        subtitle="Informasi lengkap aset perusahaan"
        icon={<Package size={24} />}
        className="mt-8"
        actions={
          <div className="flex gap-2">

            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={()=>router.back()}
            >
              Kembali
            </ActionButton>

            <ActionButton
              icon={Pencil}
              className="w-30"
              onClick={()=>router.push(`/dashboard/assets/registration/edit/${id}`)}
            >
              Edit
            </ActionButton>

          </div>
        }
      />

      {/* ===================================================== */}
      {/* CARD 1 : DATA UTAMA */}
      {/* ===================================================== */}

      <GlassCard className="p-6">
        <ActionBar
          title="Data Utama Aset"
          subtitle="Informasi dasar aset perusahaan"
        />

        <div className="grid md:grid-cols-2 gap-10 mt-6">

          <div className="space-y-2">

            <KeyValueRow label="Nama Aset" value={asset.nama_aset} />

            <KeyValueRow
              label="Kategori"
              value={asset.kategori?.name || "-"}
            />

            <KeyValueRow
              label="Tipe Aset"
              value={
                isRental
                  ? "Aset Sewa"
                  : "Aset Milik"
              }
            />

            {!isRental && (
              <>
                <KeyValueRow
                  label="Tanggal Perolehan"
                  value={formatDate(asset.tanggal_perolehan)}
                />

                <KeyValueRow
                  label="Jumlah"
                  value={`${asset.jumlah || 1} ${asset.satuan || ""}`}
                />
              </>
            )}

            {isRental && (
              <>
                <KeyValueRow
                  label="Mulai Sewa"
                  value={formatDate(asset.tanggal_mulai_sewa)}
                />

                <KeyValueRow
                  label="Akhir Sewa"
                  value={formatDate(asset.tanggal_akhir_sewa)}
                />
              </>
            )}

          </div>

          <div className="space-y-2">

            <KeyValueRow
              label="Nilai Perolehan"
              value={formatRupiah(asset.nilai_perolehan)}
            />

            <KeyValueRow
              label="Masa Manfaat"
              value={
                asset.masa_manfaat
                  ? asset.masa_manfaat + " Tahun"
                  : "-"
              }
            />

            <KeyValueRow
              label="Nilai Residu"
              value={formatRupiah(asset.nilai_residu)}
            />

          </div>

        </div>
      </GlassCard>

      {/* ===================================================== */}
      {/* CARD 2 : STATUS ASET */}
      {/* ===================================================== */}

      <GlassCard className="p-6">
        <ActionBar
          title="Status Aset"
          subtitle="Kondisi operasional aset"
        />

        <div className="grid md:grid-cols-2 gap-10 mt-6">

          <div className="space-y-2">

            <KeyValueRow
              label="Kondisi"
              value={asset.kondisi?.name || "-"}
            />

            <KeyValueRow
              label="Status"
              value={asset.status?.name || "-"}
            />

            <KeyValueRow
              label="Lokasi Penempatan"
              value={asset.location?.name || "-"}
            />

          </div>

          <div className="space-y-2">

            <KeyValueRow
              label="PIC"
              value={asset.pic_manpower?.nama || "-"}
            />

            <KeyValueRow
              label="Divisi"
              value={asset.pic_manpower?.unit_usaha?.name || (asset.pic_manpower?.penempatan_type === "company" ? "Kantor Pusat" : "-")}
            />

            <KeyValueRow
              label="Jabatan"
              value={asset.pic_manpower?.jabatan?.name || "-"}
            />

            <KeyValueRow
              label="No HP"
              value={asset.pic_manpower?.no_hp || "-"}
            />

            <KeyValueRow
              label="Email"
              value={asset.pic_manpower?.email || "-"}
            />

          </div>

        </div>
      </GlassCard>

      {/* ===================================================== */}
      {/* CARD 3 : FOTO ASET */}
      {/* ===================================================== */}

      {asset.foto && asset.foto.length > 0 && (
        <GlassCard className="p-6">
            <ActionBar
              title="Foto Aset"
              subtitle="Dokumentasi visual aset"
            />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {asset.foto.map((url, i)=>(
              <div key={i} className="h-40 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-2">
                <SmartImage
                  src={assetFileUrl(url)}
                  alt={`${asset.nama_aset} ${i + 1}`}
                  className="h-full w-full rounded-lg object-contain"
                />
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* ===================================================== */}
      {/* CARD 4 : DOKUMEN */}
      {/* ===================================================== */}

      {asset.dokumen && asset.dokumen.length > 0 && (
        <GlassCard className="p-6">
          <ActionBar
            title="Dokumen Aset"
            subtitle="File dokumen terkait aset"
          />

          <div className="space-y-2 mt-6">

            {asset.dokumen.map((doc, i) => (
              <a
                key={i}
                href={assetFileUrl(doc)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-[var(--border-soft)] px-4 py-3 text-sm font-medium text-[var(--primary)] transition hover:bg-[var(--surface-soft)]"
              >
                <span>Dokumen {i + 1}</span>
                <span className="text-xs text-[var(--text-soft)]">Buka file ↗</span>
              </a>
            ))}

          </div>
        </GlassCard>
      )}

    </div>
  );
}
