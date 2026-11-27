//===============================================================================
// apps\web\app\dashboard\(company)\company-profile\unit-usaha\edit\[id]\page.tsx
//===============================================================================

"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  FileText,
  Globe2,
  ImageIcon,
  Instagram,
  Facebook,
  LocateFixed,
  Mail,
  Map,
  MapPin,
  Music2,
  Save,
  Tag,
  Phone,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import GoogleMapPicker from "@/components/ui/common/GoogleMapPicker";
import SmartImage from "@/components/ui/common/SmartImage";
import { fetchCompanyUnit, updateCompanyUnit, uploadCompanyUnitMedia } from "../services/companyUnit.service";

/* ================= TYPES ================= */

type UnitForm = {
  unit_name: string;
  bidang_usaha_id: string;
  bidang_usaha_name: string;
  unit_address: string;
  shipping_postal_code: string;
  shipping_latitude: string;
  shipping_longitude: string;
  tagline: string;
  email: string;
  telepon: string;

  instagram: string;
  facebook: string;
  tiktok: string;

  unit_logo: string;

  jam_buka: string;
  jam_tutup: string;
  description: string;

  is_active: boolean;

  provinsi_id: string;
  provinsi_name: string;
  kabupaten_id: string;
  kabupaten_name: string;
  kecamatan_id: string;
  kecamatan_name: string;
  desa_id: string;
  desa_name: string;
};

/* ================= DEFAULT FORM ================= */

const DEFAULT_FORM: UnitForm = {
  unit_name: "",
  bidang_usaha_id: "",
  bidang_usaha_name: "",
  unit_address: "",
  shipping_postal_code: "",
  shipping_latitude: "",
  shipping_longitude: "",
  tagline: "",
  email: "",
  telepon: "",

  instagram: "",
  facebook: "",
  tiktok: "",

  unit_logo: "",

  jam_buka: "",
  jam_tutup: "",
  description: "",

  is_active: true,

  provinsi_id: "",
  provinsi_name: "",
  kabupaten_id: "",
  kabupaten_name: "",
  kecamatan_id: "",
  kecamatan_name: "",
  desa_id: "",
  desa_name: "",
};

/* ================= COMPONENT ================= */

export default function UnitUsahaEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const id = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  /* ================= STATE ================= */

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [logoError, setLogoError] = useState("");
  const [saving, setSaving] = useState(false);

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");

  const [form, setForm] = useState<UnitForm>(DEFAULT_FORM);
  useEffect(() => {
    return () => {
      if (logoPreview.startsWith("blob:")) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);
  const pickupLatitude = Number(form.shipping_latitude);
  const pickupLongitude = Number(form.shipping_longitude);
  const mapLatitude = form.shipping_latitude && Number.isFinite(pickupLatitude) ? pickupLatitude : -2.5489;
  const mapLongitude = form.shipping_longitude && Number.isFinite(pickupLongitude) ? pickupLongitude : 118.0149;

  /* ================= FIELD ================= */

  const setField = useCallback(
    <K extends keyof UnitForm>(key: K, value: UnitForm[K]) => {
      setForm((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  /* ================= LOAD DETAIL ================= */

  const loadDetail = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setLoadError("");

      const unit = await fetchCompanyUnit(id);
      const sector = Array.isArray(unit.bidang_usaha) ? unit.bidang_usaha[0] : unit.bidang_usaha;

      setForm((prev) => ({
        ...prev,
        ...unit,

        unit_name: unit.unit_name || "",
        bidang_usaha_id: unit.bidang_usaha_id || (sector as any)?.id || "",
        bidang_usaha_name: (sector as any)?.nama || (sector as any)?.name || (sector as any)?.sector_name || "",
        unit_address: unit.unit_address || "",
        shipping_postal_code: unit.shipping_postal_code || "",
        shipping_latitude: unit.shipping_latitude?.toString?.() || "",
        shipping_longitude: unit.shipping_longitude?.toString?.() || "",
        tagline: unit.tagline || "",
        email: unit.email || "",
        telepon: unit.telepon || "",

        instagram: unit.instagram || "",
        facebook: unit.facebook || "",
        tiktok: unit.tiktok || "",

        description: unit.description || "",
        unit_logo: unit.unit_logo || "",

        jam_buka: unit.jam_buka || "",
        jam_tutup: unit.jam_tutup || "",

        is_active:
          typeof unit.is_active === "boolean"
            ? unit.is_active
            : true,

        provinsi_id: unit.provinsi_id || "",
        provinsi_name: unit.provinsi_name || unit.provinsi?.name || "",

        kabupaten_id: unit.kabupaten_id || "",
        kabupaten_name: unit.kabupaten_name || unit.kabupaten?.name || "",

        kecamatan_id: unit.kecamatan_id || "",
        kecamatan_name: unit.kecamatan_name || unit.kecamatan?.name || "",

        desa_id: unit.desa_id || "",
        desa_name: unit.desa_name || unit.desa?.name || "",
      }));
    } catch (err) {
      console.error("Load unit detail error:", err);
      setLoadError(err instanceof Error ? err.message : "Data unit usaha gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [API, id]);

  /* ================= INIT ================= */

  useEffect(() => {
    if (!id) return;

    loadDetail();
  }, [
    id,
    loadDetail,
  ]);

  /* ================= UPLOAD ================= */

  const uploadMedia = async (file: File) => {
    if (!id) throw new Error("ID unit usaha tidak tersedia.");
    await uploadCompanyUnitMedia(id, file, "logo");
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {
    if (!id || saving) return;

    if (!form.unit_name.trim()) {
      alert("Nama unit usaha wajib diisi.");
      return;
    }

    try {
      setSaving(true);

      /* ---------------- UPLOAD LOGO ---------------- */

      if (logoFile) {
        await uploadMedia(logoFile);
      }

      /* ---------------- PAYLOAD ---------------- */

      const payload = {
        unit_name: form.unit_name || "",
        bidang_usaha_id: form.bidang_usaha_id || null,
        unit_address: form.unit_address || "",
        shipping_postal_code: form.shipping_postal_code || null,
        shipping_latitude: form.shipping_latitude ? Number(form.shipping_latitude) : null,
        shipping_longitude: form.shipping_longitude ? Number(form.shipping_longitude) : null,

        tagline: form.tagline || null,
        description: form.description || null,

        email: form.email || null,
        telepon: form.telepon || null,

        instagram: form.instagram || null,
        facebook: form.facebook || null,
        tiktok: form.tiktok || null,

        // Jangan kirim "" ke PostgreSQL TIME.
        jam_buka: form.jam_buka || null,
        jam_tutup: form.jam_tutup || null,

        is_active: form.is_active,

        provinsi_id: form.provinsi_id || null,
        kabupaten_id: form.kabupaten_id || null,
        kecamatan_id: form.kecamatan_id || null,
        desa_id: form.desa_id || null,
      };

      await updateCompanyUnit(id, payload);

      alert("Unit usaha berhasil diperbarui.");

      router.push(
        "/dashboard/company-profile/unit-usaha"
      );
    } catch (err) {
      console.error("Save unit usaha error:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan unit usaha."
      );
    } finally {
      setSaving(false);
    }
  };

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <div className="w-full space-y-6 px-4 pb-28">
        <PageHeader
          title="Edit Unit Usaha"
          subtitle="Lengkapi & sempurnakan profil unit bisnis"
          icon={<Building2 size={24} />}
          gradient
          className="mt-3"
        />

        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <GlassCard
              key={item}
              className="rounded-3xl p-7"
            >
              <div className="animate-pulse space-y-5">
                <div className="h-5 w-40 rounded-lg bg-[var(--surface-soft)]" />
                <div className="h-4 w-64 rounded-lg bg-[var(--surface-soft)]" />

                <div className="space-y-4">
                  <div className="h-12 rounded-2xl bg-[var(--surface-soft)]" />
                  <div className="h-12 rounded-2xl bg-[var(--surface-soft)]" />
                  <div className="h-24 rounded-2xl bg-[var(--surface-soft)]" />
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="w-full space-y-6 px-4 pb-28">
        <PageHeader title="Edit Unit Usaha" subtitle="Data unit usaha tidak tersedia." icon={<Building2 size={24} />} gradient className="mt-3" />
        <GlassCard className="space-y-4 rounded-3xl p-6">
          <p role="alert" className="text-sm text-[var(--danger)]">{loadError}</p>
          <ActionButton variant="secondary" icon={<ArrowLeft size={17} />} onClick={() => router.back()}>Kembali</ActionButton>
        </GlassCard>
      </div>
    );
  }

  /* ================= UI ================= */

  return (
    <div className="w-full space-y-6 px-4 pb-32">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <PageHeader
        title="Edit Unit Usaha"
        subtitle="Lengkapi & sempurnakan profil unit bisnis"
        icon={<Building2 size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={<ArrowLeft size={18} />}
            onClick={() => router.back()}
            disabled={saving}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ============================================================
          PROFILE STATUS
      ============================================================ */}

      <GlassCard
        className="
          relative
          overflow-hidden
          rounded-3xl
          p-6
          md:p-7
        "
      >
        <div
          className="
            pointer-events-none
            absolute
            -right-20
            -top-20
            h-48
            w-48
            rounded-full
            bg-[var(--brand-primary-soft)]
            opacity-50
            blur-3xl
          "
        />

        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <label className="group relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] shadow-sm sm:h-[76px] sm:w-[76px]" title="Ubah logo unit usaha">
              <SmartImage src={logoPreview || form.unit_logo || "/placeholder.png"} alt={`Logo ${form.unit_name || "unit usaha"}`} className="h-full w-full object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"><ImageIcon size={20} /></span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                aria-label="Pilih logo unit usaha"
                disabled={saving}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  if (file.size > 5 * 1024 * 1024) {
                    setLogoError("Ukuran logo maksimal 5 MB.");
                    event.currentTarget.value = "";
                    return;
                  }
                  setLogoError("");
                  setLogoFile(file);
                  setLogoPreview(URL.createObjectURL(file));
                  event.currentTarget.value = "";
                }}
              />
            </label>

            <div className="min-w-0">
              <h2 className="text-base font-semibold text-[var(--fg)]">
                {form.unit_name || "Unit Usaha"}
              </h2>

              <p className="mt-1 text-sm text-[var(--text-soft)]">
                Perbarui identitas, wilayah, branding, dan lokasi pickup kurir. Rekening serta metode pembayaran dikelola melalui modul Keuangan.
              </p>
              <p className="mt-2 text-xs text-[var(--text-soft)]">Klik logo untuk menggantinya. Maksimal 5 MB.</p>
              {logoError && <p role="alert" className="mt-1 text-xs text-[var(--danger)]">{logoError}</p>}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setField("is_active", !form.is_active)
            }
            disabled={saving}
            className={`
              inline-flex
              w-fit
              items-center
              gap-2
              rounded-full
              border
              px-3
              py-1.5
              text-xs
              font-semibold
              transition-colors
              disabled:cursor-not-allowed
              disabled:opacity-60
              ${
                form.is_active
                  ? "border-[var(--brand-primary-soft)] bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"
                  : "border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]"
              }
            `}
          >
            <CheckCircle2 size={14} />
            {form.is_active ? "Unit Aktif" : "Unit Nonaktif"}
          </button>
        </div>
      </GlassCard>

      {/* ============================================================
          MAIN FORM
      ============================================================ */}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {/* ==========================================================
            LEFT COLUMN
        ========================================================== */}

        <div className="space-y-6">
          {/* --------------------------------------------------------
              INFORMASI UTAMA
          -------------------------------------------------------- */}

          <GlassCard
            className="
              overflow-hidden
              rounded-3xl
              p-6
              md:p-7
            "
          >
            <SectionTitle
              title="Informasi Utama"
              description="Informasi dasar yang digunakan untuk identitas unit usaha."
            />

            <div className="mt-6 space-y-5">
              <TextInput
                label="Nama Unit"
                placeholder="Contoh: Aruna Mart Jayapura"
                icon={<Building2 size={16} />}
                value={form.unit_name}
                onChange={(value: any) =>
                  setField("unit_name", value as string)
                }
              />

              <AutoCompleteInput
                label="Bidang Usaha"
                placeholder="Cari bidang usaha"
                icon={<BriefcaseBusiness size={16} />}
                fetchUrl={`${API}/master/public/business-fields`}
                value={form.bidang_usaha_id}
                displayValue={form.bidang_usaha_name}
                valueKey="id"
                labelKey="nama"
                onChange={(value, item) => {
                  setField("bidang_usaha_id", value || "");
                  setField("bidang_usaha_name", item?.nama || "");
                }}
              />

              <TextInput
                label="Tagline"
                placeholder="Contoh: Belanja mudah, harga bersahabat"
                icon={<Tag size={16} />}
                value={form.tagline}
                onChange={(value: any) =>
                  setField("tagline", value as string)
                }
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <TextInput
                  label="Email"
                  type="email"
                  placeholder="nama@perusahaan.co.id"
                  icon={<Mail size={16} />}
                  value={form.email}
                  onChange={(value: any) =>
                    setField("email", value as string)
                  }
                />

                <TextInput
                  label="Telepon"
                  type="tel"
                  placeholder="Contoh: 081234567890"
                  icon={<Phone size={16} />}
                  value={form.telepon}
                  onChange={(value: any) =>
                    setField("telepon", value as string)
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <TextInput
                  type="time"
                  label="Jam Buka"
                  icon={<Clock3 size={16} />}
                  value={form.jam_buka}
                  onChange={(value: any) =>
                    setField("jam_buka", value as string)
                  }
                />

                <TextInput
                  type="time"
                  label="Jam Tutup"
                  icon={<Clock3 size={16} />}
                  value={form.jam_tutup}
                  onChange={(value: any) =>
                    setField("jam_tutup", value as string)
                  }
                />
              </div>

              <TextAreaInput
                label="Deskripsi"
                placeholder="Ceritakan secara singkat tentang usaha dan layanan unit ini."
                iconLeft={<FileText size={16} />}
                value={form.description}
                onChange={(value: any) =>
                  setField("description", value as string)
                }
              />
            </div>
          </GlassCard>

          <GlassCard className="overflow-hidden rounded-3xl p-6 md:p-7">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--brand-primary)]">
                <Globe2 size={18} />
              </div>
              <SectionTitle title="Media Sosial" description="Hubungkan kanal digital resmi unit usaha." />
            </div>
            <div className="mt-6 space-y-5">
              <TextInput label="Instagram" placeholder="@namaakun atau URL profil" icon={<Instagram size={16} />} value={form.instagram} onChange={(value: any) => setField("instagram", value as string)} />
              <TextInput label="Facebook" placeholder="URL halaman Facebook" icon={<Facebook size={16} />} value={form.facebook} onChange={(value: any) => setField("facebook", value as string)} />
              <TextInput label="TikTok" placeholder="@namaakun atau URL profil" icon={<Music2 size={16} />} value={form.tiktok} onChange={(value: any) => setField("tiktok", value as string)} />
            </div>
          </GlassCard>
        </div>

        {/* ==========================================================
            RIGHT COLUMN
        ========================================================== */}

        <div className="space-y-6">
          {/* --------------------------------------------------------
              ADDRESS
          -------------------------------------------------------- */}

          <GlassCard
            className="
              overflow-hidden
              rounded-3xl
              p-6
              md:p-7
            "
          >
            <div className="flex items-start gap-3">
              <div
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <MapPin size={18} />
              </div>

              <SectionTitle
                title="Alamat & Wilayah"
                description="Tentukan alamat dan struktur wilayah unit usaha."
              />
            </div>

            <div className="mt-6 space-y-5">
              <TextAreaInput
                label="Alamat"
                placeholder="Nama jalan, nomor bangunan, RT/RW, atau patokan lokasi"
                iconLeft={<MapPin size={16} />}
                value={form.unit_address}
                onChange={(value: any) =>
                  setField(
                    "unit_address",
                    value as string
                  )
                }
              />

              <div className="rounded-2xl border border-[var(--border-soft)] bg-gradient-to-br from-[var(--surface-soft)] to-[var(--card)] p-5">
                <p className="text-sm font-semibold text-[var(--fg)]">Alamat pickup kurir</p>
                <p className="mt-1 text-xs text-[var(--text-soft)]">Dipakai untuk menghitung tarif pengiriman. Isi kode pos dan titik lokasi alamat toko.</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <TextInput label="Kode pos pickup" placeholder="Contoh: 99351" icon={<MapPin size={16} />} inputMode="numeric" value={form.shipping_postal_code} onChange={(value: any) => setField("shipping_postal_code", String(value || ""))} />
                  <TextInput label="Latitude" placeholder="Contoh: -2.5489000" icon={<LocateFixed size={16} />} inputMode="decimal" value={form.shipping_latitude} onChange={(value: any) => setField("shipping_latitude", String(value || ""))} />
                  <TextInput label="Longitude" placeholder="Contoh: 140.7000000" icon={<LocateFixed size={16} />} inputMode="decimal" value={form.shipping_longitude} onChange={(value: any) => setField("shipping_longitude", String(value || ""))} />
                </div>
                <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--border-soft)]">
                  <GoogleMapPicker
                    lat={mapLatitude}
                    lng={mapLongitude}
                    onChange={(latitude, longitude) => {
                      setField("shipping_latitude", latitude.toFixed(7));
                      setField("shipping_longitude", longitude.toFixed(7));
                    }}
                  />
                </div>
                <p className="mt-2 text-xs leading-5 text-[var(--text-soft)]">Pilih titik pickup dengan mengeklik peta. Bila koordinat belum diisi, peta dimulai dari wilayah Indonesia.</p>
              </div>

              <div className="space-y-4">
                <AutoCompleteInput
                  label="Provinsi"
                  placeholder="Cari provinsi"
                  icon={<Map size={16} />}
                  fetchUrl={`${API}/wilayah/provinsi`}
                  value={form.provinsi_id}
                  displayValue={form.provinsi_name}
                  valueKey="id"
                  labelKey="name"
                  onChange={(value: any, item: any) => {
                    setField("provinsi_id", String(value || ""));
                    setField("provinsi_name", item?.name || "");

                    setField("kabupaten_id", "");
                    setField("kabupaten_name", "");
                    setField("kecamatan_id", "");
                    setField("kecamatan_name", "");
                    setField("desa_id", "");
                    setField("desa_name", "");
                  }}
                />

                <AutoCompleteInput
                  label="Kabupaten"
                  placeholder="Pilih kabupaten/kota"
                  icon={<MapPin size={16} />}
                  fetchUrl={`${API}/wilayah/kabupaten?provinsi_id=${
                    form.provinsi_id || ""
                  }`}
                  value={form.kabupaten_id}
                  displayValue={form.kabupaten_name}
                  valueKey="id"
                  labelKey="name"
                  onChange={(value: any, item: any) => {
                    setField("kabupaten_id", String(value || ""));
                    setField("kabupaten_name", item?.name || "");

                    setField("kecamatan_id", "");
                    setField("kecamatan_name", "");
                    setField("desa_id", "");
                    setField("desa_name", "");
                  }}
                />

                <AutoCompleteInput
                  label="Kecamatan"
                  placeholder="Pilih kecamatan"
                  icon={<MapPin size={16} />}
                  fetchUrl={`${API}/wilayah/kecamatan?kabupaten_id=${
                    form.kabupaten_id || ""
                  }`}
                  value={form.kecamatan_id}
                  displayValue={form.kecamatan_name}
                  valueKey="id"
                  labelKey="name"
                  onChange={(value: any, item: any) => {
                    setField("kecamatan_id", String(value || ""));
                    setField("kecamatan_name", item?.name || "");

                    setField("desa_id", "");
                    setField("desa_name", "");
                  }}
                />

                <AutoCompleteInput
                  label="Desa"
                  placeholder="Pilih desa/kelurahan"
                  icon={<MapPin size={16} />}
                  fetchUrl={`${API}/wilayah/desa?kecamatan_id=${
                    form.kecamatan_id || ""
                  }`}
                  value={form.desa_id}
                  displayValue={form.desa_name}
                  valueKey="id"
                  labelKey="name"
                  onChange={(value: any, item: any) => {
                    setField("desa_id", String(value || ""));
                    setField("desa_name", item?.name || "");
                  }}
                />
              </div>
            </div>
          </GlassCard>

        </div>
      </div>

      {/* ============================================================
          SAVE BAR
      ============================================================ */}

      <div className="sticky bottom-3 z-30 w-full">
        <div
          className="
            grid
            w-full
            grid-cols-2
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            p-3
            shadow-[0_16px_45px_rgba(15,23,42,0.14)]
            backdrop-blur-xl
          "
        >
          <div className="col-span-2 hidden min-w-0 items-center gap-2 px-1 sm:flex">
            <Save size={16} className="shrink-0 text-[var(--brand-primary)]" />
            <div><p className="text-sm font-medium text-[var(--fg)]">Simpan perubahan</p><p className="text-xs text-[var(--text-soft)]">Perubahan akan diterapkan pada unit usaha.</p></div>
          </div>

            <ActionButton
              variant="secondary"
              onClick={() => router.back()}
              disabled={saving}
              className="w-full justify-center"
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="primary"
              icon={<Save size={17} />}
              onClick={handleSubmit}
              disabled={saving}
              className="w-full justify-center"
            >
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </ActionButton>
        </div>
      </div>
    </div>
  );
}


