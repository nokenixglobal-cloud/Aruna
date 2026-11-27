"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRightLeft, CheckCircle2, MapPin, Save, UserRound } from "lucide-react";

import axios from "@/lib/axios";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import EmptyState from "@/components/ui/common/EmptyState";
import BaseModal from "@/components/modals/BaseModal";
import SmartImage from "@/components/ui/common/SmartImage";

type Manpower = {
  id: string;
  nama: string;
  no_hp?: string;
  jabatan?: { name?: string };
  jabatan_name?: string;
  penempatan_name?: string;
  unit_usaha?: { name?: string };
  penempatan_type?: string;
  employment_status?: string;
};

type Assignment = {
  id: string;
  asset_id: string;
  manpower_id: string;
  location_id?: string | null;
  tanggal_mulai?: string;
  is_active?: boolean;
  foto?: string[];
  dokumen?: string[];
};

type Asset = {
  id: string;
  nama_aset: string;
  kategori?: { name?: string };
  jumlah?: number;
  satuan?: string;
  kondisi?: { name?: string };
  status?: { name?: string };
  location?: { name?: string };
  tanggal_perolehan?: string;
  nilai_perolehan?: number | string;
  foto?: string[];
  dokumen?: string[];
  asset_pic?: Assignment[];
};

type Option = { id: string; name: string };

const getRows = (response: any) => {
  const rows = response?.data?.data ?? response?.data ?? [];
  return Array.isArray(rows) ? rows : [];
};

function assetFileUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  const origin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api\/?$/, "");
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("id-ID");
}

export default function AssetPicAssetSerahTerimaScreen() {
  const router = useRouter();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [manpower, setManpower] = useState<Manpower[]>([]);
  const [locations, setLocations] = useState<Option[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState<{ title: string; message: string; success: boolean } | null>(null);
  const [currentPicId, setCurrentPicId] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [documents, setDocuments] = useState<File[]>([]);
  const [form, setForm] = useState({ asset_id: "", manpower_id: "", tanggal_penyerahan: "", location_id: "", keterangan: "" });

  useEffect(() => {
    let mounted = true;
    async function loadOptions() {
      setLoadingOptions(true);
      setLoadError("");
      try {
        const [assetRes, manpowerRes, locationRes] = await Promise.all([
          axios.get("/assets/company-assets"),
          axios.get("/company-hrd/manpower"),
          axios.get("/assets/asset-locations"),
        ]);
        if (!mounted) return;
        setAssets(getRows(assetRes));
        setManpower(getRows(manpowerRes).filter((person: Manpower) => person.employment_status !== "inactive"));
        setLocations(getRows(locationRes).filter((location: any) => location.is_active !== false));
      } catch (error) {
        console.error("LOAD ASSET HANDOVER OPTIONS ERROR", error);
        if (mounted) setLoadError("Data aset, karyawan, atau lokasi belum dapat dimuat.");
      } finally {
        if (mounted) setLoadingOptions(false);
      }
    }
    void loadOptions();
    return () => { mounted = false; };
  }, []);

  const activeAssignments = useMemo(
    () => assets.flatMap((asset) => (asset.asset_pic ?? []).filter((assignment) => assignment.is_active).map((assignment) => ({ asset, assignment }))),
    [assets],
  );

  const currentPicOptions = useMemo(() => {
    const activeIds = new Set(activeAssignments.map(({ assignment }) => assignment.manpower_id));
    return manpower.filter((person) => activeIds.has(person.id));
  }, [activeAssignments, manpower]);

  const assetsForCurrentPic = useMemo(
    () => activeAssignments.filter(({ assignment }) => assignment.manpower_id === currentPicId).map(({ asset }) => asset),
    [activeAssignments, currentPicId],
  );

  const selectedAsset = useMemo(
    () => assetsForCurrentPic.find((asset) => asset.id === form.asset_id),
    [assetsForCurrentPic, form.asset_id],
  );

  const currentAssignment = useMemo(
    () => selectedAsset?.asset_pic?.find((assignment) => assignment.is_active),
    [selectedAsset],
  );

  const currentManpower = useMemo(
    () => manpower.find((person) => person.id === currentAssignment?.manpower_id),
    [manpower, currentAssignment],
  );

  const nextManpowerOptions = useMemo(
    () => manpower.filter((person) => person.id !== currentPicId),
    [manpower, currentPicId],
  );

  const selectedManpower = useMemo(
    () => manpower.find((person) => person.id === form.manpower_id),
    [manpower, form.manpower_id],
  );

  const isFormValid = Boolean(form.asset_id && form.manpower_id && form.tanggal_penyerahan && form.location_id);

  const updateForm = (patch: Partial<typeof form>) => setForm((current) => ({ ...current, ...patch }));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormValid || !selectedAsset) {
      setFeedback({ title: "Lengkapi data serah terima", message: "Pilih PIC lama, aset, PIC baru, tanggal, dan lokasi sebelum menyimpan.", success: false });
      return;
    }

    setSaving(true);
    let assignmentCreated = false;
    try {
      const photoPaths: string[] = [];
      for (const file of photos) {
        const body = new FormData();
        body.append("file", file);
        const response = await axios.post("/upload/assets-pic/foto", body, { headers: { "Content-Type": "multipart/form-data" } });
        if (response.data?.path) photoPaths.push(response.data.path);
      }

      const documentPaths: string[] = [];
      for (const file of documents) {
        const body = new FormData();
        body.append("file", file);
        const response = await axios.post("/upload/assets-pic/document", body, { headers: { "Content-Type": "multipart/form-data" } });
        if (response.data?.path) documentPaths.push(response.data.path);
      }

      await axios.post("/assets/assets-pic", {
        asset_id: form.asset_id,
        manpower_id: form.manpower_id,
        location_id: form.location_id,
        tanggal_penyerahan: form.tanggal_penyerahan,
        keterangan: form.keterangan.trim() || undefined,
        foto: photoPaths,
        dokumen: documentPaths,
      });
      assignmentCreated = true;
      setFeedback({
        title: "Serah terima berhasil dicatat",
        message: `${selectedAsset.nama_aset} kini menjadi tanggung jawab ${selectedManpower?.nama || "PIC baru"}. Penugasan sebelumnya tersimpan di riwayat.`,
        success: true,
      });
    } catch (error) {
      console.error("CREATE ASSET HANDOVER ERROR", error);
      setFeedback(assignmentCreated
        ? { title: "Serah terima tersimpan", message: "Penugasan berhasil tercatat, tetapi ada dokumentasi yang belum tersimpan. Silakan lengkapi dari detail penugasan.", success: true }
        : { title: "Serah terima gagal", message: "Perubahan belum tersimpan. Periksa data dan koneksi lalu coba lagi.", success: false });
    } finally {
      setSaving(false);
    }
  }

  const closeFeedback = () => {
    const succeeded = feedback?.success;
    setFeedback(null);
    if (succeeded) router.push("/dashboard/assets/pic-asset");
  };

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Serah Terima Aset"
        subtitle="Alihkan tanggung jawab aset dan simpan bukti penyerahannya."
        icon={<ArrowRightLeft size={24} />}
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
      />

      {loadError ? (
        <GlassCard className="p-4 sm:p-5">
          <EmptyState title="Form serah terima belum siap" description={loadError} actionLabel="Muat Ulang" onAction={() => window.location.reload()} variant="compact" />
        </GlassCard>
      ) : loadingOptions ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Memuat pilihan serah terima" description="Aset, karyawan, dan lokasi sedang dimuat." variant="compact" /></GlassCard>
      ) : assets.length === 0 ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Belum ada aset" description="Registrasikan aset terlebih dahulu sebelum membuat penugasan PIC." variant="compact" /></GlassCard>
      ) : currentPicOptions.length === 0 ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Belum ada penugasan yang dapat dialihkan" description="Tetapkan PIC saat registrasi aset terlebih dahulu. Setelah itu, perpindahan tanggung jawab dapat dicatat di sini." variant="compact" /></GlassCard>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <GlassCard className="p-4 sm:p-5">
              <ActionBar title="Penugasan Saat Ini" subtitle="Tentukan pemegang aset yang akan menyerahkan tanggung jawab." />
              <div className="mt-5 space-y-4">
                <SearchableSelect
                  label="PIC Saat Ini"
                  value={currentPicId}
                  onChange={(value) => {
                    setCurrentPicId(String(value));
                    updateForm({ asset_id: "", manpower_id: "", location_id: "" });
                  }}
                  options={currentPicOptions.map((person) => ({ label: person.nama, value: person.id }))}
                />
                <SearchableSelect
                  label="Aset yang Dialihkan"
                  value={form.asset_id}
                  onChange={(value) => {
                    const assetId = String(value);
                    const asset = assetsForCurrentPic.find((item) => item.id === assetId);
                    const active = asset?.asset_pic?.find((assignment) => assignment.is_active);
                    updateForm({ asset_id: assetId, location_id: active?.location_id || "" });
                  }}
                  disabled={!currentPicId}
                  options={assetsForCurrentPic.map((asset) => ({ label: `${asset.nama_aset}${asset.kategori?.name ? ` · ${asset.kategori.name}` : ""}`, value: asset.id }))}
                />
                {selectedAsset && currentAssignment && (
                  <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-4">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[var(--text-soft)]">Ringkasan Penugasan Aktif</p>
                    <div className="space-y-2">
                      <KeyValueRow label="Aset" value={selectedAsset.nama_aset} />
                      <KeyValueRow label="PIC" value={currentManpower?.nama || "—"} />
                      <KeyValueRow label="Mulai bertanggung jawab" value={formatDate(currentAssignment.tanggal_mulai)} />
                      <KeyValueRow label="Lokasi saat ini" value={locations.find((item) => item.id === currentAssignment.location_id)?.name || "—"} />
                    </div>
                  </div>
                )}
                {selectedAsset?.foto?.[0] && (
                  <div className="h-48 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-2">
                    <SmartImage src={assetFileUrl(selectedAsset.foto[0])} alt={selectedAsset.nama_aset} className="h-full w-full rounded-xl object-contain" />
                  </div>
                )}
              </div>
            </GlassCard>

            <GlassCard className="p-4 sm:p-5">
              <ActionBar title="PIC Penerima" subtitle="Tetapkan penerima dan detail penugasan baru." />
              <div className="mt-5 space-y-4">
                <SearchableSelect
                  label="PIC / Manpower Baru"
                  value={form.manpower_id}
                  onChange={(value) => updateForm({ manpower_id: String(value) })}
                  disabled={!form.asset_id}
                  options={nextManpowerOptions.map((person) => ({ label: person.nama, value: person.id }))}
                />
                {selectedManpower && (
                  <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-4">
                    <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[var(--primary)]"><UserRound size={15} />Data PIC Penerima</div>
                    <div className="space-y-2">
                      <KeyValueRow label="Nama" value={selectedManpower.nama} />
                      <KeyValueRow label="Jabatan" value={selectedManpower.jabatan?.name || selectedManpower.jabatan_name || "—"} />
                      <KeyValueRow label="Penempatan" value={selectedManpower.unit_usaha?.name || selectedManpower.penempatan_name || (selectedManpower.penempatan_type === "company" ? "Kantor Pusat" : "—")} />
                      <KeyValueRow label="No. HP" value={selectedManpower.no_hp || "—"} />
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DatePicker label="Tanggal Serah Terima" value={form.tanggal_penyerahan} onChange={(value: string) => updateForm({ tanggal_penyerahan: value })} />
                  <SearchableSelect
                    label="Lokasi Penempatan Baru"
                    value={form.location_id}
                    onChange={(value) => updateForm({ location_id: String(value) })}
                    options={locations.map((location) => ({ label: location.name, value: location.id }))}
                  />
                </div>
                <TextAreaInput label="Catatan Serah Terima" placeholder="Catatan kondisi atau informasi penting saat penyerahan" value={form.keterangan} onChange={(value) => updateForm({ keterangan: String(value) })} />
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <UploadGalleryField label="Foto Kondisi Aset" files={photos} onChange={setPhotos} />
                  <UploadDocumentField label="Dokumen / BAST" value={documents} onChange={setDocuments} />
                </div>
                {!isFormValid && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2.5 text-xs text-[var(--text-soft)]">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-amber-600" />
                    Lengkapi PIC saat ini, aset, PIC penerima, tanggal, dan lokasi untuk mengaktifkan penyimpanan.
                  </div>
                )}
              </div>
            </GlassCard>
          </div>

          <StickyActionCard
            icon={<ArrowRightLeft size={18} />}
            title="Simpan Serah Terima"
            description="Penugasan lama ditutup dan penugasan baru masuk ke riwayat aset."
            action={<ActionButton type="submit" icon={Save} loading={saving} disabled={!isFormValid || saving}>Simpan Serah Terima</ActionButton>}
          />
        </form>
      )}

      <BaseModal
        open={Boolean(feedback)}
        onClose={closeFeedback}
        title={feedback?.title}
        subtitle={feedback?.success ? "Perubahan berhasil diproses." : "Data belum tersimpan."}
        icon={feedback?.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        closeOnOverlay={!feedback?.success}
        footer={
          <>
            {!feedback?.success && <ActionButton variant="outline" onClick={() => setFeedback(null)}>Periksa Kembali</ActionButton>}
            <ActionButton onClick={closeFeedback}>{feedback?.success ? "Ke Daftar PIC Aset" : "Mengerti"}</ActionButton>
          </>
        }
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{feedback?.message}</p>
      </BaseModal>
    </div>
  );
}
