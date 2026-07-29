//============================================================================
// D:\aruna\apps\web\app\dashboard\assets\pic-asset\detail\[id]\page.tsx
//============================================================================

"use client";

import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  ClipboardCheck,
  ArrowLeft,
  Pencil,
  ImageIcon,
  FileText
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import ActionButton from "@/components/ui/buttons/ActionButton";

/* ================= TYPES ================= */

type Asset = {
  id: string;
  nama_aset: string;
  kategori?: { name: string };

  jumlah?: number;
  satuan?: string;

  kondisi?: { name: string };
  status?: { name: string };

  location?: { name: string };

  tanggal_perolehan?: string;
  nilai_perolehan?: number;

  foto?: string[];
  dokumen?: string[];
};

type Manpower = {
  id: string;
  nama: string;
  jabatan_name?: string;
  penempatan_name?: string;
  no_hp?: string;
};

type PicAssetDetail = {
  id: string;

  asset?: Asset;
  manpower?: Manpower;

  jumlah?: number;
  satuan?: string;

  kondisi?: { name: string };
  status?: { name: string };

  location?: { name: string };

  tanggal_penyerahan?: string;

  keterangan?: string;

  foto?: string[];
  dokumen?: string[];

  created_at?: string;
  updated_at?: string;
};

/* ================= PAGE ================= */

export default function Page() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PicAssetDetail | null>(null);

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    if (!id) return;

    async function load() {
      try {
        const res = await axios.get(`/assets/assets-pic/${id}`);
        const detail = res.data?.data || res.data;

        setData(detail);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  if (loading) {
    return (
      <div className="p-6 text-sm text-gray-500">
        Memuat data aset...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 text-sm text-red-500">
        Data tidak ditemukan
      </div>
    );
  }

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Detail Serah Terima Aset"
        subtitle="Informasi lengkap penugasan aset kepada personel"
        icon={<ClipboardCheck size={24} />}
        className="mt-8"
        actions={
          <div className="flex gap-2">

            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={() => router.back()}
            >
              Kembali
            </ActionButton>

            <ActionButton
              icon={Pencil}
              onClick={() =>
                router.push(`/dashboard/assets/pic-asset/edit/${id}`)
              }
            >
              Edit
            </ActionButton>

          </div>
        }
      />

      <div className="grid md:grid-cols-2 gap-10">

        {/* ================= LEFT : PROFIL ASET ================= */}

        <GlassCard className="p-6">

          <ActionBar
            title="Profil Aset"
            subtitle="Informasi dasar aset"
          />

          <div className="mt-6 space-y-3">

            <KeyValueRow
              label="Nama Aset"
              value={data.asset?.nama_aset || "-"}
            />

            <KeyValueRow
              label="Kategori"
              value={data.asset?.kategori?.name || "-"}
            />

            <KeyValueRow
              label="Jumlah"
              value={data.asset?.jumlah || "-"}
            />

            <KeyValueRow
              label="Satuan"
              value={data.asset?.satuan || "-"}
            />

            <KeyValueRow
              label="Kondisi"
              value={data.asset?.kondisi?.name || "-"}
            />

            <KeyValueRow
              label="Status"
              value={data.asset?.status?.name || "-"}
            />

            <KeyValueRow
              label="Lokasi"
              value={data.asset?.location?.name || "-"}
            />

            <KeyValueRow
              label="Tanggal Perolehan"
              value={
                data.asset?.tanggal_perolehan
                  ? new Date(
                      data.asset.tanggal_perolehan
                    ).toLocaleDateString("id-ID")
                  : "-"
              }
            />

            <KeyValueRow
              label="Nilai Perolehan"
              value={
                data.asset?.nilai_perolehan
                  ? "Rp " +
                    Number(
                      data.asset.nilai_perolehan
                    ).toLocaleString("id-ID")
                  : "-"
              }
            />

          </div>

          {/* FOTO ASET */}
          {data.asset?.foto?.length ? (
            <div className="mt-6 border rounded-xl overflow-hidden">
              <img
                src={
                  data.asset.foto[0]?.startsWith("http")
                    ? data.asset.foto[0]
                    : `http://localhost:4000${data.asset.foto[0]}`
                }
                className="w-full h-56 object-contain p-3"
              />
            </div>
          ) : null}
          
          {data.asset?.dokumen?.length ? (
            <div className="mt-4 space-y-2">

              <div className="text-sm font-medium flex items-center gap-2">
                <FileText size={16} />
                Dokumen Aset
              </div>

              {data.asset.dokumen.map((doc, i) => (
                <a
                  key={i}
                  href={
                    doc.startsWith("http")
                      ? doc
                      : `http://localhost:4000${doc}`
                  }
                  target="_blank"
                  className="block text-blue-600 hover:underline text-sm"
                >
                  Download Dokumen {i + 1}
                </a>
              ))}

            </div>
          ) : null}          
        </GlassCard>

        {/* ================= RIGHT : DATA PIC ================= */}

        <GlassCard className="p-6">

          <ActionBar
            title="Data PIC / Manpower"
            subtitle="Personel yang bertanggung jawab atas aset"
          />

          <div className="mt-6 space-y-3">

            <KeyValueRow
              label="Nama"
              value={data.manpower?.nama || "-"}
            />

            <KeyValueRow
              label="Divisi"
              value={data.manpower?.penempatan_name || "-"}
            />

            <KeyValueRow
              label="Jabatan"
              value={data.manpower?.jabatan_name || "-"}
            />

            <KeyValueRow
              label="No HP"
              value={data.manpower?.no_hp || "-"}
            />

          </div>

        </GlassCard>

        {/* ================= DETAIL SERAH TERIMA ================= */}

        <GlassCard className="p-6">

          <ActionBar
            title="Detail Serah Terima"
            subtitle="Data penugasan aset kepada PIC"
          />

          <div className="mt-6 space-y-3">

            <KeyValueRow
              label="Tanggal Serah Terima"
              value={
                data.tanggal_penyerahan
                  ? new Date(
                      data.tanggal_penyerahan
                    ).toLocaleDateString("id-ID")
                  : "-"
              }
            />

            <KeyValueRow
              label="Jumlah"
              value={data.jumlah || "-"}
            />

            <KeyValueRow
              label="Satuan"
              value={data.satuan || "-"}
            />

            <KeyValueRow
              label="Kondisi Saat Diserahkan"
              value={data.kondisi?.name || "-"}
            />

            <KeyValueRow
              label="Status Saat Ini"
              value={data.status?.name || "-"}
            />

            <KeyValueRow
              label="Lokasi Penempatan"
              value={data.location?.name || "-"}
            />

            <KeyValueRow
              label="Keterangan"
              value={data.keterangan || "-"}
            />

          </div>

        </GlassCard>

        {/* ================= DOKUMEN ================= */}

        <GlassCard className="p-6">

          <ActionBar
            title="Dokumen & Foto Serah Terima"
            subtitle="Dokumentasi kondisi aset saat diserahkan"
          />

          <div className="mt-6 space-y-4">

            {/* FOTO */}

            {data.foto?.length ? (
              <div>

                <div className="flex items-center gap-2 mb-2 text-sm font-medium">
                  <ImageIcon size={16} />
                  Foto Serah Terima
                </div>

                <div className="grid grid-cols-3 gap-3">

                  {data.foto.map((img, i) => (
                    <img
                      key={i}
                      src={
                        img.startsWith("http")
                          ? img
                          : `http://localhost:4000${img}`
                      }
                      className="rounded-lg border object-cover h-28 w-full"
                    />
                  ))}

                </div>

              </div>
            ) : null}

            {/* DOKUMEN */}

            {data.dokumen?.length ? (
              <div>

                <div className="flex items-center gap-2 mb-2 text-sm font-medium">
                  <FileText size={16} />
                  Dokumen
                </div>

                <div className="space-y-2">

                  {data.dokumen.map((doc, i) => (
                    <a
                      key={i}
                      href={
                        doc.startsWith("http")
                          ? doc
                          : `http://localhost:4000${doc}`
                      }
                      target="_blank"
                      className="block text-teal-600 hover:underline text-sm"
                    >
                      Download Dokumen {i + 1}
                    </a>
                  ))}

                </div>

              </div>
            ) : null}

          </div>

        </GlassCard>

      </div>

    </div>
  );
}