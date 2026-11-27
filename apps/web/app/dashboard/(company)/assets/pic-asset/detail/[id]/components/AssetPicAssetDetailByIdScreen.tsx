"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRightLeft, FileText, Image as ImageIcon, Pencil, UserRoundCheck } from "lucide-react";

import axios from "@/lib/axios";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import SmartImage from "@/components/ui/common/SmartImage";

type AssignmentDetail = {
  id: string;
  asset_id: string;
  manpower_id: string;
  location_id?: string | null;
  tanggal_mulai?: string;
  tanggal_selesai?: string | null;
  is_active?: boolean;
  keterangan?: string | null;
  foto?: string[];
  dokumen?: string[];
  created_at?: string;
  asset?: {
    nama_aset?: string;
    jumlah?: number;
    satuan?: string;
    tipe_aset?: string;
    nilai_perolehan?: number | string;
    tanggal_perolehan?: string;
    kategori?: { name?: string };
    kondisi?: { name?: string };
    status?: { name?: string };
    location?: { name?: string };
    foto?: string[];
    dokumen?: string[];
  };
  manpower?: {
    nama?: string;
    no_hp?: string;
    email?: string;
    jabatan?: { name?: string };
    unit_usaha?: { name?: string };
    penempatan_type?: string;
  };
  location?: { name?: string };
};

function assetFileUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  const origin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api\/?$/, "");
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("id-ID");
}

function formatCurrency(value?: number | string) {
  if (value === undefined || value === null || value === "") return "—";
  return `Rp ${Number(value).toLocaleString("id-ID")}`;
}

export default function AssetPicAssetDetailByIdScreen() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<AssignmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await axios.get(`/assets/assets-pic/${id}`);
        if (mounted) setData(response.data?.data ?? response.data ?? null);
      } catch (cause) {
        console.error("LOAD PIC ASSIGNMENT DETAIL ERROR", cause);
        if (mounted) setError("Detail serah terima tidak dapat dimuat atau tidak tersedia pada company ini.");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    if (id) void load();
    return () => { mounted = false; };
  }, [id]);

  if (loading) return <div className="px-2 py-8"><EmptyState title="Memuat detail serah terima" description="Informasi penugasan sedang disiapkan." variant="compact" /></div>;
  if (!data) return <div className="px-2 py-8"><EmptyState title="Detail penugasan tidak ditemukan" description={error || "Data tidak tersedia."} action={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/dashboard/assets/pic-asset")}>Kembali ke PIC Aset</ActionButton>} /></div>;

  const isActive = data.is_active !== false;
  const placement = data.manpower?.unit_usaha?.name || (data.manpower?.penempatan_type === "company" ? "Kantor Pusat" : "—");

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader
        title="Detail Serah Terima Aset"
        subtitle="Rincian penanggung jawab, lokasi penempatan, dan bukti serah terima."
        icon={<ArrowRightLeft size={24} />}
        className="mt-6"
        actions={
          <div className="flex gap-2">
            <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>
            {isActive && <ActionButton icon={Pencil} onClick={() => router.push(`/dashboard/assets/pic-asset/edit/${id}`)}>Ubah Detail</ActionButton>}
          </div>
        }
      />

      <div className="flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/60 px-4 py-3 text-xs">
        <span className={`h-2 w-2 rounded-full ${isActive ? "bg-emerald-500" : "bg-slate-400"}`} />
        <span className="font-semibold">{isActive ? "Penugasan Aktif" : "Riwayat Penugasan"}</span>
        <span className="text-[var(--text-soft)]">{isActive ? "PIC saat ini bertanggung jawab atas aset ini." : `Berakhir ${formatDate(data.tanggal_selesai)}.`}</span>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <GlassCard className="p-4 sm:p-5">
          <ActionBar title="Profil Aset" subtitle="Aset yang menjadi objek serah terima." />
          <div className="mt-5 space-y-2">
            <KeyValueRow label="Nama Aset" value={data.asset?.nama_aset || "—"} />
            <KeyValueRow label="Kategori" value={data.asset?.kategori?.name || "—"} />
            <KeyValueRow label="Jumlah" value={`${data.asset?.jumlah ?? 1}${data.asset?.satuan ? ` ${data.asset.satuan}` : ""}`} />
            <KeyValueRow label="Kondisi Saat Ini" value={data.asset?.kondisi?.name || "—"} />
            <KeyValueRow label="Status Aset" value={data.asset?.status?.name || "—"} />
            <KeyValueRow label="Lokasi Aset" value={data.asset?.location?.name || "—"} />
            <KeyValueRow label="Tanggal Perolehan" value={formatDate(data.asset?.tanggal_perolehan)} />
            <KeyValueRow label="Nilai Perolehan" value={formatCurrency(data.asset?.nilai_perolehan)} />
          </div>
          {data.asset?.foto?.length ? (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {data.asset.foto.map((photo, index) => (
                <div key={`${photo}-${index}`} className="h-32 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-1.5">
                  <SmartImage src={assetFileUrl(photo)} alt={`${data.asset?.nama_aset || "Aset"} ${index + 1}`} className="h-full w-full rounded-lg object-contain" />
                </div>
              ))}
            </div>
          ) : null}
          {data.asset?.dokumen?.length ? (
            <div className="mt-4 space-y-2">
              <p className="flex items-center gap-2 text-xs font-semibold"><FileText size={15} />Dokumen aset</p>
              {data.asset.dokumen.map((document, index) => <FileLink key={`${document}-${index}`} href={assetFileUrl(document)} label={`Dokumen aset ${index + 1}`} />)}
            </div>
          ) : null}
        </GlassCard>

        <GlassCard className="p-4 sm:p-5">
          <ActionBar title="PIC / Manpower" subtitle="Personel yang bertanggung jawab selama periode penugasan." />
          <div className="mt-5 space-y-2">
            <KeyValueRow label="Nama" value={data.manpower?.nama || "—"} />
            <KeyValueRow label="Jabatan" value={data.manpower?.jabatan?.name || "—"} />
            <KeyValueRow label="Penempatan" value={placement} />
            <KeyValueRow label="No. HP" value={data.manpower?.no_hp || "—"} />
            <KeyValueRow label="Email" value={data.manpower?.email || "—"} />
          </div>
        </GlassCard>

        <GlassCard className="p-4 sm:p-5">
          <ActionBar title="Detail Penugasan" subtitle="Tanggal mulai, lokasi, serta catatan penyerahan." />
          <div className="mt-5 space-y-2">
            <KeyValueRow label="Mulai Bertanggung Jawab" value={formatDate(data.tanggal_mulai)} />
            <KeyValueRow label="Akhir Penugasan" value={formatDate(data.tanggal_selesai)} />
            <KeyValueRow label="Lokasi Penempatan" value={data.location?.name || "—"} />
            <KeyValueRow label="Catatan Serah Terima" value={data.keterangan || "—"} />
          </div>
        </GlassCard>

        <GlassCard className="p-4 sm:p-5">
          <ActionBar title="Bukti Serah Terima" subtitle="Foto dan dokumen yang tersimpan pada penugasan ini." />
          <div className="mt-5 space-y-4">
            {data.foto?.length ? (
              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold"><ImageIcon size={15} />Foto kondisi saat diserahkan</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {data.foto.map((photo, index) => (
                    <div key={`${photo}-${index}`} className="h-28 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-1.5">
                      <SmartImage src={assetFileUrl(photo)} alt={`Foto serah terima ${index + 1}`} className="h-full w-full rounded-lg object-contain" />
                    </div>
                  ))}
                </div>
              </div>
            ) : <EmptyState title="Belum ada foto serah terima" variant="compact" />}
            {data.dokumen?.length ? (
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-xs font-semibold"><FileText size={15} />Dokumen / BAST</p>
                {data.dokumen.map((document, index) => <FileLink key={`${document}-${index}`} href={assetFileUrl(document)} label={`Dokumen serah terima ${index + 1}`} />)}
              </div>
            ) : <EmptyState title="Belum ada dokumen serah terima" variant="compact" />}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

function FileLink({ href, label }: { href: string; label: string }) {
  return <a href={href} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-xl border border-[var(--border-soft)] px-3 py-2.5 text-xs font-medium text-[var(--primary)] transition hover:bg-[var(--surface-soft)]"><span>{label}</span><span className="text-[10px] text-[var(--text-soft)]">Buka file ↗</span></a>;
}
