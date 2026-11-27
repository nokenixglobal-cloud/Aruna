// ============================================================
// apps/web/app/admin/marketplace/supporters/components/SupporterForm.tsx
// ============================================================

"use client";

import { useEffect, useState, type ChangeEvent } from "react";

import {
  FileText,
  Globe,
  Hash,
  Image as ImageIcon,
  MapPin,
  Save,
  Tags,
  UserRound,
  LockKeyhole,
  Upload,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import { useTheme } from "@/components/ui/theme/ThemeProvider";

import type {
  SystemSupporter,
  SystemSupporterFormData,
} from "../types/supporters.types";

// ============================================================
// TYPES
// ============================================================

interface Props {
  open: boolean;
  data: SystemSupporter | null;
  form: SystemSupporterFormData;
  saving: boolean;

  /** ID provinsi dari akun admin yang sedang login. */
  currentUserProvinceId?: string | null;

  /** True hanya untuk Super Admin. */
  isSuperAdmin?: boolean;

  onClose: () => void;

  onChange: <K extends keyof SystemSupporterFormData>(
    field: K,
    value: SystemSupporterFormData[K],
  ) => void;

  onSubmit: (
    event: React.FormEvent<HTMLFormElement>,
  ) => void;

  onLogoFileChange: (file: File | null) => void;
}

// ============================================================
// TYPES: PROVINCE API
// ============================================================

interface ProvinceOption {
  id: string | number;
  name: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";
const API_BASE =
  API_URL.replace(/\/api\/?$/, "") || "http://localhost:4000";

// ============================================================
// HELPERS
// ============================================================

function isObject(
  value: unknown,
): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function extractProvinces(
  response: unknown,
): ProvinceOption[] {
  if (!isObject(response) && !Array.isArray(response)) {
    return [];
  }

  let records: unknown = response;

  if (isObject(response)) {
    if (Array.isArray(response.data)) {
      records = response.data;
    } else if (Array.isArray(response.items)) {
      records = response.items;
    } else if (
      isObject(response.data) &&
      Array.isArray(response.data.items)
    ) {
      records = response.data.items;
    }
  }

  if (!Array.isArray(records)) {
    return [];
  }

  return records.filter(
    (item): item is ProvinceOption =>
      isObject(item) &&
      (typeof item.id === "string" ||
        typeof item.id === "number") &&
      typeof item.name === "string",
  );
}

function getSupporterLogoUrl(value?: string | null): string | null {
  const normalized = value?.trim();
  if (!normalized) return null;

  if (/^https?:\/\//i.test(normalized)) return normalized;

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
// COMPONENT
// ============================================================

export default function SupporterForm({
  open,
  data,
  form,
  saving,
  currentUserProvinceId = null,
  isSuperAdmin = false,
  onClose,
  onChange,
  onSubmit,
  onLogoFileChange,
}: Props) {
  const { palette } = useTheme();

  // Admin provinsi tidak boleh mengganti cakupan wilayah.
  const isProvinceLocked =
    !isSuperAdmin &&
    currentUserProvinceId !== null &&
    currentUserProvinceId !== undefined &&
    String(currentUserProvinceId).trim() !== "";

  const normalizedProvinceId =
    currentUserProvinceId === null ||
    currentUserProvinceId === undefined
      ? ""
      : String(currentUserProvinceId).trim();

  const effectiveProvinceId = isProvinceLocked
    ? normalizedProvinceId
    : form.provinsi_id || "";

  const [isNational, setIsNational] = useState(
    isProvinceLocked ? false : !form.provinsi_id,
  );

  const [provinceName, setProvinceName] = useState("");
  const [provinceNameLoading, setProvinceNameLoading] =
    useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState("");
  const [failedLogoSrc, setFailedLogoSrc] = useState("");
  const [logoFileName, setLogoFileName] = useState("");
  const [logoError, setLogoError] = useState("");

  useEffect(() => {
    if (open) return;

    setLogoFile(null);
    setLogoFileName("");
    setLogoError("");
    onLogoFileChange(null);
  }, [open, onLogoFileChange]);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreviewUrl("");
      return;
    }

    const previewUrl = URL.createObjectURL(logoFile);
    setLogoPreviewUrl(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [logoFile]);

  const supporterLogoSrc =
    logoPreviewUrl || getSupporterLogoUrl(form.logo_url) || "";

  useEffect(() => {
    setFailedLogoSrc("");
  }, [supporterLogoSrc]);

  const handleLogoFileChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";

    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setLogoFile(null);
      setLogoFileName("");
      setLogoError("Format file harus PNG, JPG, atau WEBP.");
      onLogoFileChange(null);
      return;
    }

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

  // ==========================================================
  // SYNC FORM SCOPE
  // ==========================================================

  useEffect(() => {
    if (!open) return;

    if (isProvinceLocked) {
      setIsNational(false);

      if (form.provinsi_id !== effectiveProvinceId) {
        onChange("provinsi_id", effectiveProvinceId);
      }

      return;
    }

    setIsNational(!form.provinsi_id);
  }, [
    open,
    isProvinceLocked,
    effectiveProvinceId,
    form.provinsi_id,
    onChange,
  ]);

  // ==========================================================
  // LOAD PROVINCE NAME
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
      setProvinceNameLoading(true);
      setProvinceName("");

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
          throw new Error(
            "Gagal mengambil daftar provinsi.",
          );
        }

        const result: unknown = await response.json();
        const provinces = extractProvinces(result);

        const selectedProvince = provinces.find(
          (province) =>
            String(province.id).trim() ===
            normalizedProvinceId,
        );

        if (!controller.signal.aborted) {
          setProvinceName(
            selectedProvince?.name ?? "",
          );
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

    return () => {
      controller.abort();
    };
  }, [
    open,
    isProvinceLocked,
    normalizedProvinceId,
  ]);

  // ==========================================================
  // HANDLERS
  // ==========================================================

  const handleNationalChange = (
    checked: boolean,
  ) => {
    if (isProvinceLocked || saving) return;

    setIsNational(checked);

    if (checked) {
      onChange("provinsi_id", "");
    }
  };

  // ==========================================================
  // DERIVED VALUES
  // ==========================================================

  const isEdit = Boolean(data);

  const headerTitle = isEdit
    ? "Perbarui Pendukung"
    : "Tambah Pendukung";

  const headerDescription = isEdit
    ? "Perbarui identitas, logo, website, cakupan wilayah, dan status pendukung marketplace."
    : "Masukkan identitas, logo, website, cakupan wilayah, dan status pendukung marketplace.";

  const submitDisabled =
    saving ||
    (!isNational && !effectiveProvinceId);

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Pendukung" : "Tambah Pendukung"}
      description="Kelola informasi pendukung marketplace."
      size="md"
      closeOnOverlayClick={!saving}
      closeOnEscape={!saving}
      footerClassName="!pb-2"
      contentClassName="
        px-4
        pb-6
        pt-4
        sm:px-5
      "
      footer={
        <div className="flex items-end gap-2">
          <ActionButton
            type="button"
            variant="outline"
            className="flex-1 justify-center"
            disabled={saving}
            onClick={onClose}
          >
            Batal
          </ActionButton>

          <ActionButton
            type="submit"
            form="supporter-form"
            variant="primary"
            className="flex-1 justify-center"
            loading={saving}
            disabled={submitDisabled}
            icon={<Save size={16} />}
          >
            {saving
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : "Simpan Pendukung"}
          </ActionButton>
        </div>
      }
    >
      <form
        id="supporter-form"
        onSubmit={onSubmit}
        className="space-y-5"
      >
        {/* FORM HEADER */}

        <div
          className="
            flex items-center gap-3 rounded-2xl
            border border-[var(--border-soft)]
            bg-[var(--surface-soft)] p-4
          "
        >
          <div
            className="
              flex h-11 w-11 shrink-0 items-center
              justify-center rounded-2xl text-white shadow-lg
            "
            style={{
              background: `linear-gradient(
                135deg,
                ${palette.primary},
                ${palette.secondary}
              )`,
            }}
          >
            <UserRound size={19} />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--fg)]">
              {headerTitle}
            </p>

            <p className="mt-0.5 text-[11px] leading-5 text-[var(--text-soft)]">
              {headerDescription}
            </p>
          </div>
        </div>

        {/* INFORMASI PENDUKUNG */}

        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-soft)] pb-2">
            <UserRound
              size={17}
              className="text-[var(--primary)]"
            />
            <p className="text-sm font-semibold text-[var(--fg)]">
              Informasi Pendukung
            </p>
          </div>

          <TextInput
            label="Kode Pendukung"
            name="code"
            value={form.code}
            placeholder="Contoh: SUPPORTER-001"
            iconLeft={<Hash size={17} />}
            required
            disabled={saving}
            onChange={(value: string) =>
              onChange("code", value.toUpperCase())
            }
          />

          <TextInput
            label="Nama Pendukung"
            name="name"
            value={form.name}
            placeholder="Masukkan nama organisasi atau pendukung"
            iconLeft={<Tags size={17} />}
            required
            disabled={saving}
            onChange={(value: string) =>
              onChange("name", value)
            }
          />

          <TextAreaInput
            label="Deskripsi"
            value={form.description}
            placeholder="Jelaskan profil atau informasi singkat pendukung"
            iconLeft={<FileText size={17} />}
            rows={3}
            onChange={(value: string) =>
              onChange("description", value)
            }
          />
        </section>

        {/* LOGO DAN WEBSITE */}

        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-soft)] pb-2">
            <Globe
              size={17}
              className="text-[var(--primary)]"
            />
            <p className="text-sm font-semibold text-[var(--fg)]">
              Logo dan Website
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ImageIcon size={16} className="text-[var(--primary)]" />
              <p className="text-sm font-semibold text-[var(--fg)]">
                Logo Pendukung
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label
                className={`flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--primary)] transition hover:border-[var(--primary)] hover:bg-[var(--surface-hover)] ${saving ? "cursor-not-allowed opacity-50" : ""}`}
                aria-label="Pilih atau unggah logo pendukung"
                title="Pilih atau unggah logo pendukung"
              >
                {supporterLogoSrc && failedLogoSrc !== supporterLogoSrc ? (
                  <img
                    src={supporterLogoSrc}
                    alt="Pratinjau logo organisasi pendukung"
                    className="h-full w-full rounded-xl object-contain p-1"
                    onError={() => setFailedLogoSrc(supporterLogoSrc)}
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
                  Pilih atau unggah logo pendukung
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
            label="Website"
            name="website"
            value={form.website}
            placeholder="https://example.com"
            iconLeft={<Globe size={17} />}
            disabled={saving}
            onChange={(value: string) =>
              onChange("website", value)
            }
          />
        </section>

        {/* CAKUPAN WILAYAH */}

        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-soft)] pb-2">
            <MapPin
              size={17}
              className="text-[var(--primary)]"
            />
            <p className="text-sm font-semibold text-[var(--fg)]">
              Cakupan Wilayah
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
            <div className="flex items-start gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--primary)]"
                style={{
                  background: `color-mix(
                    in srgb,
                    ${palette.primary} 12%,
                    transparent
                  )`,
                }}
              >
                <Globe size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--fg)]">
                  Pengaturan Cakupan
                </p>
                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Tentukan apakah pendukung berlaku secara nasional atau hanya untuk provinsi tertentu.
                </p>
              </div>
            </div>

            {!isProvinceLocked && (
              <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] p-3">
                <input
                  type="checkbox"
                  checked={isNational}
                  onChange={(event) =>
                    handleNationalChange(
                      event.target.checked,
                    )
                  }
                  disabled={saving}
                  className="h-4 w-4 shrink-0 accent-[var(--primary)]"
                />

                <span className="text-sm font-medium text-[var(--fg)]">
                  Berlaku untuk semua wilayah
                </span>
              </label>
            )}

            {isProvinceLocked && (
              <div className="mt-4 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] p-3">
                <p className="text-sm font-medium text-[var(--fg)]">
                  Wilayah mengikuti provinsi akun Anda
                </p>
                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Anda hanya dapat membuat pendukung untuk provinsi yang terdaftar pada akun Anda.
                </p>
              </div>
            )}
          </div>

          {/* PROVINSI ADMIN: TAMPILKAN NAMA */}

          {!isNational &&
            (isProvinceLocked ? (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-[var(--fg)]">
                  Provinsi
                </label>

                <div
                  className="
                    flex min-h-11 items-center gap-3
                    rounded-xl border border-[var(--border-soft)]
                    bg-[var(--surface-soft)] px-3 py-2
                    text-sm text-[var(--fg)]
                  "
                >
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
                  Provinsi otomatis mengikuti akun admin dan tidak dapat diubah.
                </p>
              </div>
            ) : (
              <SearchableSelect
                label="Provinsi"
                placeholder="Pilih provinsi cakupan"
                searchPlaceholder="Cari nama provinsi..."
                emptyMessage="Provinsi tidak ditemukan"
                fetchUrl={`${API_URL}/wilayah/provinsi`}
                valueKey="id"
                labelKey="name"
                value={effectiveProvinceId}
                onChange={(value: string) => {
                  onChange("provinsi_id", value);
                }}
                icon={<MapPin size={17} />}
                required
                disabled={saving}
              />
            ))}

          <div className="flex items-start gap-3 rounded-xl bg-[var(--surface-soft)] p-3">
            <MapPin
              size={17}
              className="mt-0.5 shrink-0 text-[var(--primary)]"
            />

            <p className="text-xs leading-5 text-[var(--text-soft)]">
              {isNational
                ? "Pendukung berlaku untuk seluruh wilayah yang didukung sistem."
                : effectiveProvinceId
                  ? isProvinceLocked
                    ? "Pendukung dibatasi otomatis pada provinsi akun Anda."
                    : "Pendukung dibatasi pada provinsi yang dipilih."
                  : "Pilih provinsi yang menjadi cakupan pendukung sebelum menyimpan."}
            </p>
          </div>
        </section>

        {/* STATUS PENDUKUNG */}

        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-soft)] pb-2">
            <Save
              size={17}
              className="text-[var(--primary)]"
            />
            <p className="text-sm font-semibold text-[var(--fg)]">
              Status Pendukung
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
            <CheckboxFilterItem
              label="Pendukung aktif"
              description="Pendukung dapat ditampilkan di marketplace sesuai cakupan wilayahnya."
              checked={form.is_active}
              onChange={(checked: boolean) =>
                onChange("is_active", checked)
              }
            />
          </div>
        </section>
      </form>
    </Drawer>
  );
}
