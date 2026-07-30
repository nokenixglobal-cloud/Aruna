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

/* ===================================================== */
/* TYPES */
/* ===================================================== */

type AssetDetail = {
  id: string;
  nama_aset: string;

  tipe_aset: "milik" | "sewa";

  tanggal_perolehan?: string;
  tanggal_mulai_sewa?: string;
  tanggal_akhir_sewa?: string;

  jumlah?: number;
  satuan?: string;

  nilai_perolehan?: number;
  masa_manfaat?: number;
  nilai_residu?: number;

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

function formatRupiah(val?: number) {
  if (!val) return "-";
  return "Rp " + Number(val).toLocaleString("id-ID");
}

function formatDate(val?: string) {
  if (!val) return "-";
  return new Date(val).toLocaleDateString("id-ID");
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
      <div className="p-6 text-sm text-gray-500">
        Memuat data aset...
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="p-6 text-sm text-red-500">
        Data aset tidak ditemukan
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
                asset.tipe_aset === "sewa"
                  ? "Aset Sewa"
                  : "Aset Milik"
              }
            />

            {asset.tipe_aset === "milik" && (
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

            {asset.tipe_aset === "sewa" && (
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
              value={
                asset.pic_manpower?.unit_usaha?.name ||
                asset.pic_manpower?.penempatan_type === "company"
                  ? "Company"
                  : "-"
              }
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
<img
  key={i}
  src={`http://localhost:4000${url}`}
  className="w-full h-40 object-contain bg-white rounded-lg border p-2"
/>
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
  href={`http://localhost:4000${doc}`}
  target="_blank"
  className="block text-sm text-blue-600 hover:underline"
>
  Dokumen {i + 1}
</a>
            ))}

          </div>
        </GlassCard>
      )}

    </div>
  );
}