// ============================================================
// apps/web/app/admin/marketplace/sponsors/components/SponsorForm.tsx
// ============================================================


"use client";

import { useEffect, useState, type ChangeEvent } from "react";

import {
  AlertCircle,
  Building2,
  FileText,
  Globe,
  Hash,
  Image as ImageIcon,
  LockKeyhole,
  MapPin,
  Save,
  Tags,
  Upload,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import { useTheme } from "@/components/ui/theme/ThemeProvider";

import type { SystemSponsorFormData } from "../types/sponsors.types";

interface Props {
  open: boolean;
  form: SystemSponsorFormData;
  saving: boolean;
  error: string | null;
  isEditing: boolean;

  isSuperAdmin: boolean;
  currentUserProvinceId: string | null;

  onClose: () => void;

  onChange: <K extends keyof SystemSponsorFormData>(
    field: K,
    value: SystemSponsorFormData[K],
  ) => void;

  onSave: () => void;
  onLogoFileChange: (file: File | null) => void;
}

interface ProvinceOption {
  id: string | number;
  name: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
const API_BASE =
  API_URL.replace(/\/api\/?$/, "") || "http://localhost:4000";

function getSponsorLogoUrl(value?: string | null): string | null {
  const normalized = value?.trim();
  if (!normalized) return null;

  if (/^https?:\/\//i.test(normalized)) {
    return normalized;
  }

  if (/^[a-zA-Z]:[\\/]/.test(normalized)) {
    const path = normalized.replace(/\\/g, "/");
    const uploadsIndex = path.toLowerCase().lastIndexOf("/uploads/");
    return uploadsIndex < 0
      ? null
      : `${API_BASE}${path.slice(uploadsIndex)}`;
  }

  const path = normalized.startsWith("/")
    ? normalized
    : `/${normalized}`;
  return `${API_BASE}${path}`;
}

// ============================================================
// NORMALIZE PROVINCE RESPONSE
// ============================================================

function extractProvinces(response: unknown): ProvinceOption[] {
  if (Array.isArray(response)) {
    return response.filter(
      (item): item is ProvinceOption =>
        item !== null &&
        typeof item === "object" &&
        "id" in item &&
        "name" in item &&
        (typeof item.id === "string" ||
          typeof item.id === "number") &&
        typeof item.name === "string",
    );
  }

  if (!response || typeof response !== "object") {
    return [];
  }

  const result = response as {
    data?: unknown;
    items?: unknown;
  };

  if (Array.isArray(result.data)) {
    return extractProvinces(result.data);
  }

  if (Array.isArray(result.items)) {
    return extractProvinces(result.items);
  }

  if (result.data && typeof result.data === "object") {
    return extractProvinces(
      (result.data as { items?: unknown }).items,
    );
  }

  return [];
}

// ============================================================
// COMPONENT
// ============================================================

export default function SponsorForm({
  open,
  form,
  saving,
  error,
  isEditing,
  isSuperAdmin,
  currentUserProvinceId,
  onClose,
  onChange,
  onSave,
  onLogoFileChange,
}: Props) {
  const { palette } = useTheme();

  const normalizedProvinceId =
    currentUserProvinceId == null
      ? ""
      : String(currentUserProvinceId).trim();

  // Admin Provinsi selalu menggunakan provinsi akunnya.
  const isProvinceLocked =
    !isSuperAdmin && normalizedProvinceId !== "";

  const effectiveProvinceId = isProvinceLocked
    ? normalizedProvinceId
    : form.provinsi_id.trim();

  // State terpisah agar checkbox nasional bisa dilepas
  // meskipun belum ada provinsi yang dipilih.
  const [isNationalState, setIsNationalState] = useState(false);
  const [lastProvinceId, setLastProvinceId] = useState("");
  const [provinceName, setProvinceName] = useState("");
  const [provinceNameLoading, setProvinceNameLoading] =
    useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState("");
  const [failedLogoSrc, setFailedLogoSrc] = useState("");
  const [logoFileName, setLogoFileName] = useState("");
  const [logoError, setLogoError] = useState("");

  useEffect(() => {
    if (!open) return;
    setLogoFile(null);
    setLogoFileName("");
    setLogoError("");
  }, [open]);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreviewUrl("");
      return;
    }

    const previewUrl = URL.createObjectURL(logoFile);
    setLogoPreviewUrl(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [logoFile]);

  const sponsorLogoSrc =
    logoPreviewUrl || getSponsorLogoUrl(form.logo_url) || "";

  useEffect(() => {
    setFailedLogoSrc("");
  }, [sponsorLogoSrc]);

  const handleLogoFileChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.currentTarget.files?.[0] ?? null;
    event.currentTarget.value = "";

    if (!file) return;

    if (file.size > 200 * 1024) {
      setLogoFile(null);
      setLogoFileName("");
      setLogoError("Ukuran maksimal 200 KB.");
      onLogoFileChange(null);
      return;
    }

    setLogoError("");
    setLogoFile(file);
    setLogoFileName(file.name);
    onLogoFileChange(file);
  };

  const isNational = isSuperAdmin && isNationalState;

  // Sinkronkan nilai ketika drawer dibuka.
  useEffect(() => {
    if (!open) return;

    const provinceId = isProvinceLocked
      ? normalizedProvinceId
      : form.provinsi_id.trim();

    setIsNationalState(isSuperAdmin && !provinceId);
    setLastProvinceId(provinceId);
  }, [open, isSuperAdmin]);

  // Pastikan provinsi Admin Provinsi selalu sesuai akun.
  useEffect(() => {
    if (!open || !isProvinceLocked) return;

    if (form.provinsi_id.trim() !== normalizedProvinceId) {
      onChange("provinsi_id", normalizedProvinceId);
    }
  }, [
    open,
    isProvinceLocked,
    normalizedProvinceId,
    form.provinsi_id,
    onChange,
  ]);

  // ==========================================================
  // LOAD PROVINCE NAME FOR LOCKED PROVINCE ADMIN
  // ==========================================================

  useEffect(() => {
    if (
      !open ||
      !isProvinceLocked ||
      !normalizedProvinceId
    ) {
      setProvinceName("");
      setProvinceNameLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadProvinceName() {
      setProvinceName("");
      setProvinceNameLoading(true);

      try {
        const response = await fetch(
          `${API_URL}/wilayah/provinsi`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          },
        );

        if (!response.ok) {
          throw new Error("Gagal mengambil daftar provinsi.");
        }

        const result: unknown = await response.json();
        const provinces = extractProvinces(result);

        const selectedProvince = provinces.find(
          (province) =>
            String(province.id).trim() === normalizedProvinceId,
        );

        if (!controller.signal.aborted) {
          setProvinceName(selectedProvince?.name ?? "");
        }
      } catch {
        if (!controller.signal.aborted) {
          setProvinceName("");
        }
      } finally {
        if (!controller.signal.aborted) {
          setProvinceNameLoading(false);
        }
      }
    }

    void loadProvinceName();

    return () => controller.abort();
  }, [open, isProvinceLocked, normalizedProvinceId]);

  // ==========================================================
  // FORM VALIDATION
  // ==========================================================

  const hasProvinceSelection =
    effectiveProvinceId.trim() !== "";

  const canSave =
    form.code.trim() !== "" &&
    form.name.trim() !== "" &&
    !logoError &&
    (isSuperAdmin
      ? isNational || hasProvinceSelection
      : isProvinceLocked &&
        effectiveProvinceId === normalizedProvinceId) &&
    !saving;

  // ==========================================================
  // NATIONAL SCOPE
  // ==========================================================

  const handleNationalChange = (checked: boolean) => {
    if (!isSuperAdmin || saving) return;

    if (checked) {
      if (form.provinsi_id.trim()) {
        setLastProvinceId(form.provinsi_id.trim());
      }

      setIsNationalState(true);
      onChange("provinsi_id", "");
      return;
    }

    setIsNationalState(false);

    // Pulihkan provinsi sebelumnya jika ada.
    onChange("provinsi_id", lastProvinceId);
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Sponsor" : "Tambah Sponsor"}
      description="Kelola informasi sponsor, logo, website, dan cakupan wilayah."
      size="md"
      closeOnOverlayClick={!saving}
      closeOnEscape={!saving}
      contentClassName="px-4 pb-6 pt-4 sm:px-5"
      footer={
        <div className="flex gap-2">
          <ActionButton
            type="button"
            variant="outline"
            className="flex-1 justify-center"
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </ActionButton>

          <ActionButton
            type="button"
            variant="primary"
            className="flex-1 justify-center"
            onClick={onSave}
            disabled={!canSave}
            loading={saving}
            icon={<Save size={16} />}
          >
            {saving
              ? "Menyimpan..."
              : isEditing
                ? "Simpan Perubahan"
                : "Simpan Sponsor"}
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-5">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-2.5 text-xs text-red-600"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* HEADER */}

        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
            }}
          >
            <Building2 size={19} />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--fg)]">
              {isEditing ? "Perbarui Sponsor" : "Tambah Sponsor Baru"}
            </p>

            <p className="mt-0.5 text-[11px] leading-5 text-[var(--text-soft)]">
              Atur identitas, logo, website, status, dan cakupan sponsor.
            </p>
          </div>
        </div>

        {/* IDENTITAS SPONSOR */}

        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-soft)] pb-2">
            <Building2 size={17} className="text-[var(--primary)]" />
            <p className="text-sm font-semibold text-[var(--fg)]">
              Identitas Sponsor
            </p>
          </div>

          <TextInput
            label="Kode Sponsor"
            name="code"
            value={form.code}
            placeholder="Contoh: SPN-PAPUA-001"
            iconLeft={<Hash size={17} />}
            required
            disabled={saving}
            onChange={(value: string) =>
              onChange("code", value.toUpperCase())
            }
          />

          <TextInput
            label="Nama Sponsor"
            name="name"
            value={form.name}
            placeholder="Masukkan nama perusahaan atau sponsor"
            iconLeft={<Tags size={17} />}
            required
            disabled={saving}
            onChange={(value: string) => onChange("name", value)}
          />

          {/* LOGO */}

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ImageIcon
                size={16}
                className="text-[var(--primary)]"
              />
              <p className="text-sm font-semibold text-[var(--fg)]">
                Logo Sponsor
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label
                className={`flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--primary)] transition hover:border-[var(--primary)] hover:bg-[var(--surface-hover)] ${saving ? "cursor-not-allowed opacity-50" : ""}`}
                aria-label="Pilih atau unggah logo sponsor"
                title="Pilih atau unggah logo sponsor"
              >
                {sponsorLogoSrc && failedLogoSrc !== sponsorLogoSrc ? (
                  <img
                    src={sponsorLogoSrc}
                    alt="Pratinjau logo sponsor yang dipilih"
                    className="h-full w-full rounded-xl object-contain p-1"
                    onError={() => setFailedLogoSrc(sponsorLogoSrc)}
                  />
                ) : (
                  <Upload size={20} />
                )}
                <input
                  type="file"
                  className="sr-only"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={saving}
                  onChange={handleLogoFileChange}
                />
              </label>

              <div className="min-w-0 space-y-1">
                <p className="text-xs font-semibold text-[var(--fg)]">
                  Pilih atau unggah logo sponsor
                </p>
                <p className="text-[11px] leading-4 text-[var(--text-soft)]">
                  Format PNG, JPG, atau WEBP. Ukuran maksimal 200 KB.
                </p>
                {logoFileName && (
                  <p className="truncate text-[11px] text-[var(--primary)]">
                    {logoFileName}
                  </p>
                )}
                {logoError && (
                  <p className="text-[11px] text-red-600" role="alert">
                    {logoError}
                  </p>
                )}
              </div>
            </div>
          </div>

          <TextInput
            label="Website Sponsor"
            name="website"
            value={form.website}
            placeholder="https://example.com"
            iconLeft={<Globe size={17} />}
            disabled={saving}
            onChange={(value: string) => onChange("website", value)}
          />

          <TextAreaInput
            label="Deskripsi Sponsor"
            value={form.description}
            placeholder="Jelaskan profil, layanan, atau informasi sponsor..."
            iconLeft={<FileText size={17} />}
            rows={3}
            onChange={(value: string) =>
              onChange("description", value)
            }
          />
        </section>

        {/* CAKUPAN WILAYAH */}

        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-soft)] pb-2">
            <MapPin size={17} className="text-[var(--primary)]" />
            <p className="text-sm font-semibold text-[var(--fg)]">
              Cakupan Wilayah
            </p>
          </div>

          {/* NASIONAL: SUPER ADMIN SAJA */}

          {isSuperAdmin && (
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-[var(--primary)]"
                checked={isNational}
                disabled={saving}
                onChange={(event) =>
                  handleNationalChange(event.target.checked)
                }
              />

              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[var(--fg)]">
                  Sponsor Nasional
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--text-soft)]">
                  Sponsor berlaku untuk seluruh wilayah dan tidak
                  dikaitkan dengan provinsi tertentu.
                </span>
              </span>
            </label>
          )}

          {/* ADMIN PROVINSI: PROVINSI TERKUNCI */}

          {isProvinceLocked ? (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[var(--fg)]">
                Provinsi
              </label>

              <div className="flex min-h-11 items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--fg)]">
                <MapPin
                  size={17}
                  className="shrink-0 text-[var(--primary)]"
                />

                <span className="min-w-0 flex-1">
                  {provinceNameLoading
                    ? "Memuat nama provinsi..."
                    : provinceName ||
                      `Provinsi ID: ${normalizedProvinceId}`}
                </span>

                <LockKeyhole
                  size={16}
                  className="shrink-0 text-[var(--text-soft)]"
                  aria-label="Provinsi terkunci"
                />
              </div>

              <p className="text-xs leading-5 text-[var(--text-soft)]">
                Provinsi mengikuti akun admin yang sedang masuk dan
                tidak dapat diubah.
              </p>
            </div>
          ) : (
            /* SUPER ADMIN: BISA MEMILIH PROVINSI */
            !isNational && (
              <SearchableSelect
                label="Provinsi"
                placeholder="Pilih provinsi sponsor"
                searchPlaceholder="Cari nama provinsi..."
                emptyMessage="Provinsi tidak ditemukan"
                fetchUrl={`${API_URL}/wilayah/provinsi`}
                valueKey="id"
                labelKey="name"
                value={form.provinsi_id}
                onChange={(value: string) => {
                  if (!isSuperAdmin || saving) return;

                  setLastProvinceId(value);
                  onChange("provinsi_id", value);
                }}
                icon={<MapPin size={17} />}
                required
                disabled={saving}
              />
            )
          )}

          <div className="flex items-start gap-3 rounded-xl bg-[var(--surface-soft)] p-3">
            <MapPin
              size={17}
              className="mt-0.5 shrink-0 text-[var(--primary)]"
            />

            <p className="text-xs leading-5 text-[var(--text-soft)]">
              {isNational
                ? "Cakupan nasional: sponsor tidak terikat pada satu provinsi."
                : isProvinceLocked
                  ? "Provinsi sponsor mengikuti wilayah akun admin dan tidak dapat diubah."
                  : "Sponsor berlaku untuk provinsi yang dipilih."}
            </p>
          </div>
        </section>

        {/* STATUS */}

        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-soft)] pb-2">
            <Save size={17} className="text-[var(--primary)]" />
            <p className="text-sm font-semibold text-[var(--fg)]">
              Status Sponsor
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--primary)]"
                style={{
                  background: `color-mix(in srgb, ${palette.primary} 12%, transparent)`,
                }}
              >
                <Building2 size={19} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--fg)]">
                  Sponsor Aktif
                </p>
                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Tentukan apakah sponsor berstatus aktif.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={form.is_active}
              aria-label="Status sponsor aktif"
              disabled={saving}
              onClick={() =>
                onChange("is_active", !form.is_active)
              }
              className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
                form.is_active
                  ? "bg-[var(--primary)]"
                  : "bg-[var(--border)]"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                  form.is_active ? "left-[22px]" : "left-0.5"
                }`}
              />
            </button>
          </div>
        </section>

        {/* PRATINJAU */}

        {form.name.trim() && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[var(--border-soft)] pb-2">
              <ImageIcon
                size={17}
                className="text-[var(--primary)]"
              />
              <p className="text-sm font-semibold text-[var(--fg)]">
                Pratinjau Sponsor
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)]">
              <div className="flex items-center gap-4 p-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-soft)] bg-white">
                  {sponsorLogoSrc && failedLogoSrc !== sponsorLogoSrc ? (
                    <img
                      src={sponsorLogoSrc}
                      alt={`Logo ${form.name}`}
                      className="h-full w-full object-contain p-2"
                      onError={() => setFailedLogoSrc(sponsorLogoSrc)}
                    />
                  ) : (
                    <span className="text-sm font-bold tracking-wide text-[var(--primary)]">
                      {form.name
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")
                        .toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold text-[var(--fg)]">
                    {form.name}
                  </p>

                  <p className="mt-1 text-xs text-[var(--text-soft)]">
                    {form.code || "Kode sponsor belum diisi"}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        form.is_active
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-gray-500/10 text-gray-500"
                      }`}
                    >
                      {form.is_active ? "Aktif" : "Nonaktif"}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-soft)]">
                      <MapPin size={12} />
                      {isNational
                        ? "Nasional"
                        : isProvinceLocked
                          ? provinceName || "Tingkat Provinsi"
                          : "Tingkat Provinsi"}
                    </span>
                  </div>
                </div>
              </div>

              {form.description.trim() && (
                <div className="border-t border-[var(--border-soft)] px-4 py-3">
                  <p className="text-xs leading-5 text-[var(--text-soft)]">
                    {form.description}
                  </p>
                </div>
              )}

              {form.website.trim() && (
                <div className="flex items-center gap-2 border-t border-[var(--border-soft)] px-4 py-3">
                  <Globe
                    size={14}
                    className="shrink-0 text-[var(--primary)]"
                  />
                  <p className="break-all text-xs text-[var(--primary)]">
                    {form.website}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </Drawer>
  );
}
