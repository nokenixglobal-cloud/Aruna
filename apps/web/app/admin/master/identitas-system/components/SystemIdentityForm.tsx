// ============================================================
// apps/web/app/admin/master/identitas-system/components/SystemIdentityForm.tsx
// ============================================================

"use client";

import {
  Loader2,
  Save,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  useId,
  useRef,
  useState,
} from "react";

import Image from "next/image";
import Drawer from "@/components/Drawer";

import SectionTitle from "@/components/ui/common/SectionTitle";
import ActionButton from "@/components/ui/buttons/ActionButton";

import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

import type {
  SystemCompany,
  SystemIdentityField,
  SystemIdentityFormData,
} from "../types/system-identity.types";
import { getSystemInitials } from "./systemIdentityInitials";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "";

interface Props {
  open: boolean;
  data: SystemCompany | null;
  form: SystemIdentityFormData;
  saving: boolean;
  error: string | null;

  onClose: () => void;

  onChange: <K extends SystemIdentityField>(
    field: K,
    value: SystemIdentityFormData[K],
  ) => void;

  onSubmit: (
    event: React.FormEvent<HTMLFormElement>,
  ) => void;

}

export default function SystemIdentityForm({
  open,
  data,
  form,
  saving,
  error,
  onClose,
  onChange,
  onSubmit,
}: Props) {

  const formId = useId();
  const logoInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [failedLogoSrc, setFailedLogoSrc] = useState<string | null>(null);
  const logoSrc = logoPreview ?? form.logo_url;
  const busy = saving || uploading;

  async function uploadLogo(file: File) {
    if (busy || !data?.id) return;

    setUploadError("");
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setUploadError("Pilih logo PNG, JPG, atau WebP maksimal 5 MB.");
      return;
    }

    const preview = URL.createObjectURL(file);
    setLogoPreview(preview);
    setUploading(true);

    try {
      const payload = new FormData();
      payload.append("file", file);

      const response = await fetch(`${API_URL}/upload/system-company-logo/${data.id}`, {
        method: "POST",
        credentials: "include",
        body: payload,
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(typeof result?.message === "string" ? result.message : "Logo gagal diunggah.");
      }

      const url = result?.url ?? result?.data?.url;
      if (typeof url !== "string" || !url) throw new Error("URL logo tidak ditemukan.");

      const staticBase = API_URL.replace(/\/api\/?$/, "");
      onChange("logo_url", /^https?:\/\//i.test(url) ? url : `${staticBase}${url.startsWith("/") ? "" : "/"}${url}`);
    } catch (uploadError) {
      setUploadError(uploadError instanceof Error ? uploadError.message : "Logo gagal diunggah.");
    } finally {
      setLogoPreview(null);
      URL.revokeObjectURL(preview);
      setUploading(false);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        data
          ? "Ubah Identitas System"
          : "Buat Identitas System"
      }
      description={
        data
          ? "Perbarui informasi resmi platform."
          : "Isi informasi resmi platform Anda."
      }
      size="lg"
      showClose={!busy}
      closeOnEscape={!busy}
      closeOnOverlayClick={!busy}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <ActionButton variant="outline" icon={X} fullWidth disabled={busy} onClick={onClose}>
            Batal
          </ActionButton>
          <ActionButton type="submit" form={formId} icon={Save} fullWidth disabled={busy} loading={saving}>
            Simpan
          </ActionButton>
        </div>
      }
    >
      <form
        id={formId}
        onSubmit={(event) => {
          if (busy) event.preventDefault();
          else onSubmit(event);
        }}
      >
        {/* ==================================================
            FORM CONTENT
        ================================================== */}

        <div className="space-y-8 pb-6">

          {/* ==================================================
              IDENTITAS UTAMA
          ================================================== */}

          <section className="space-y-5">

            <SectionTitle title="Identitas Utama" />

            <div className="flex items-start gap-4">
              <div className="flex w-20 shrink-0 flex-col items-center gap-1.5">
                <input
                  ref={logoInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  hidden
                  disabled={busy || !data?.id}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void uploadLogo(file);
                  }}
                />
                <button
                  type="button"
                  disabled={busy || !data?.id}
                  aria-label={logoSrc ? "Ganti logo sistem" : "Unggah logo sistem"}
                  title={logoSrc ? "Ganti logo sistem" : "Unggah logo sistem"}
                  onClick={() => logoInput.current?.click()}
                  className="relative grid size-20 place-items-center overflow-hidden rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)] p-2 text-[var(--primary)] transition-colors hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)] disabled:cursor-not-allowed"
                >
                  {(!logoSrc || failedLogoSrc === logoSrc) && (
                    <span className="absolute inset-0 grid place-items-center text-2xl font-bold tracking-wide text-[var(--primary)]" aria-hidden="true">
                      {getSystemInitials(form.name || form.code)}
                    </span>
                  )}
                  {logoSrc ? (
                    <Image
                      key={logoSrc}
                      src={logoSrc}
                      alt=""
                      width={64}
                      height={64}
                      unoptimized
                      onError={(event) => {
                        setFailedLogoSrc(logoSrc);
                      }}
                      className="relative size-full object-contain"
                    />
                  ) : null}
                  {uploading && (
                    <span className="absolute inset-0 grid place-items-center bg-[var(--surface)]/70">
                      <Loader2 size={20} className="animate-spin" aria-label="Mengunggah logo" />
                    </span>
                  )}
                </button>
                <span className="text-center text-[10px] text-[var(--text-soft)]">Logo Sistem</span>
              </div>
              <div className="min-w-0 pt-1">
                <p className="text-xs font-medium text-[var(--text-soft)]">Kode Sistem</p>
                <p className="mt-1 break-words text-base font-semibold text-[var(--fg)]">
                  {form.code || "Identitas baru"}
                </p>
                {form.name && (
                  <p className="mt-1 break-words text-sm text-[var(--text-soft)]">{form.name}</p>
                )}
              </div>
            </div>
            {!data?.id && (
              <p className="text-xs text-[var(--text-muted)]">Logo dapat diunggah setelah identitas pertama kali disimpan.</p>
            )}
            {uploadError && <p role="alert" className="text-xs text-[var(--danger)]">{uploadError}</p>}

            {!data && (
              <TextInput
                label="Kode Sistem"
                value={form.code}
                required
                onChange={(value) => onChange("code", value.toUpperCase())}
                placeholder="ARUNA"
              />
            )}

            <TextInput
              label="Nama System"
              value={form.name}
              required
              onChange={(value) =>
                onChange(
                  "name",
                  String(value),
                )
              }
              placeholder="Aruna"
            />

            <TextInput
              label="Tagline"
              value={form.tagline}
              onChange={(value) =>
                onChange(
                  "tagline",
                  String(value),
                )
              }
              placeholder="Digital Business Platform"
            />

            <TextAreaInput
              label="Deskripsi"
              rows={4}
              value={form.description}
              onChange={(value) =>
                onChange(
                  "description",
                  String(value),
                )
              }
              placeholder="Deskripsi singkat tentang platform..."
            />

          </section>

          {/* ==================================================
              KONTAK
          ================================================== */}

          <section className="space-y-5">

            <SectionTitle title="Informasi Kontak" />

            <TextInput
              label="Alamat"
              value={form.alamat}
              onChange={(value) =>
                onChange(
                  "alamat",
                  String(value),
                )
              }
              placeholder="Alamat resmi system"
            />

            <div className="grid gap-5 sm:grid-cols-2">

              <TextInput
                label="Telepon"
                value={form.telepon}
                onChange={(value) =>
                  onChange(
                    "telepon",
                    String(value),
                  )
                }
                placeholder="+62..."
              />

              <TextInput
                label="Email"
                type="email"
                value={form.email}
                onChange={(value) =>
                  onChange(
                    "email",
                    String(value),
                  )
                }
                placeholder="info@example.com"
              />

            </div>

            <TextInput
              label="Website"
              value={form.website}
              onChange={(value) =>
                onChange(
                  "website",
                  String(value),
                )
              }
              placeholder="https://example.com"
            />

          </section>

          {/* ==================================================
              SOCIAL
          ================================================== */}

          <section className="space-y-5">

            <SectionTitle title="Media Sosial" />

            <div className="grid gap-5 sm:grid-cols-2">

              <TextInput
                label="Instagram"
                value={form.instagram}
                onChange={(value) =>
                  onChange(
                    "instagram",
                    String(value),
                  )
                }
                placeholder="https://instagram.com/..."
              />

              <TextInput
                label="Facebook"
                value={form.facebook}
                onChange={(value) =>
                  onChange(
                    "facebook",
                    String(value),
                  )
                }
                placeholder="https://facebook.com/..."
              />

              <TextInput
                label="TikTok"
                value={form.tiktok}
                onChange={(value) =>
                  onChange(
                    "tiktok",
                    String(value),
                  )
                }
                placeholder="https://tiktok.com/@..."
              />

              <TextInput
                label="YouTube"
                value={form.youtube}
                onChange={(value) =>
                  onChange(
                    "youtube",
                    String(value),
                  )
                }
                placeholder="https://youtube.com/..."
              />

            </div>

          </section>

          {/* ==================================================
              LOKASI
          ================================================== */}

          <section className="space-y-5">

            <SectionTitle title="Lokasi System" />

            <div className="grid gap-5 sm:grid-cols-2">

              {/* PROVINSI */}

              <AutoCompleteInput
                label="Provinsi"
                fetchUrl={`${API_URL}/wilayah/provinsi`}
                value={form.provinsi_id || ""}
                displayValue={
                  form.provinsi_name || ""
                }
                valueKey="id"
                labelKey="name"
                onChange={(v, item) => {

                  if (!item || !v) {
                    onChange(
                      "provinsi_id",
                      "",
                    );

                    onChange(
                      "provinsi_name",
                      "",
                    );

                    onChange(
                      "kabupaten_id",
                      "",
                    );

                    onChange(
                      "kabupaten_name",
                      "",
                    );

                    onChange(
                      "kecamatan_id",
                      "",
                    );

                    onChange(
                      "kecamatan_name",
                      "",
                    );

                    onChange(
                      "desa_id",
                      "",
                    );

                    onChange(
                      "desa_name",
                      "",
                    );

                    return;
                  }

                  onChange(
                    "provinsi_id",
                    String(v),
                  );

                  onChange(
                    "provinsi_name",
                    String(item.name),
                  );

                  onChange(
                    "kabupaten_id",
                    "",
                  );

                  onChange(
                    "kabupaten_name",
                    "",
                  );

                  onChange(
                    "kecamatan_id",
                    "",
                  );

                  onChange(
                    "kecamatan_name",
                    "",
                  );

                  onChange(
                    "desa_id",
                    "",
                  );

                  onChange(
                    "desa_name",
                    "",
                  );
                }}
              />

              {/* KABUPATEN */}

              <AutoCompleteInput
                label="Kabupaten / Kota"
                disabled={!form.provinsi_id}
                fetchUrl={
                  `${API_URL}/wilayah/kabupaten` +
                  `?provinsi_id=${form.provinsi_id}`
                }
                value={
                  form.kabupaten_id || ""
                }
                displayValue={
                  form.kabupaten_name || ""
                }
                valueKey="id"
                labelKey="name"
                onChange={(v, item) => {

                  if (!item || !v) {
                    onChange(
                      "kabupaten_id",
                      "",
                    );

                    onChange(
                      "kabupaten_name",
                      "",
                    );

                    onChange(
                      "kecamatan_id",
                      "",
                    );

                    onChange(
                      "kecamatan_name",
                      "",
                    );

                    onChange(
                      "desa_id",
                      "",
                    );

                    onChange(
                      "desa_name",
                      "",
                    );

                    return;
                  }

                  onChange(
                    "kabupaten_id",
                    String(v),
                  );

                  onChange(
                    "kabupaten_name",
                    String(item.name),
                  );

                  onChange(
                    "kecamatan_id",
                    "",
                  );

                  onChange(
                    "kecamatan_name",
                    "",
                  );

                  onChange(
                    "desa_id",
                    "",
                  );

                  onChange(
                    "desa_name",
                    "",
                  );
                }}
              />

              {/* KECAMATAN */}

              <AutoCompleteInput
                label="Kecamatan"
                disabled={!form.kabupaten_id}
                fetchUrl={
                  `${API_URL}/wilayah/kecamatan` +
                  `?kabupaten_id=${form.kabupaten_id}`
                }
                value={
                  form.kecamatan_id || ""
                }
                displayValue={
                  form.kecamatan_name || ""
                }
                valueKey="id"
                labelKey="name"
                onChange={(v, item) => {

                  if (!item || !v) {
                    onChange(
                      "kecamatan_id",
                      "",
                    );

                    onChange(
                      "kecamatan_name",
                      "",
                    );

                    onChange(
                      "desa_id",
                      "",
                    );

                    onChange(
                      "desa_name",
                      "",
                    );

                    return;
                  }

                  onChange(
                    "kecamatan_id",
                    String(v),
                  );

                  onChange(
                    "kecamatan_name",
                    String(item.name),
                  );

                  onChange(
                    "desa_id",
                    "",
                  );

                  onChange(
                    "desa_name",
                    "",
                  );
                }}
              />

              {/* DESA */}

              <AutoCompleteInput
                label="Desa"
                disabled={!form.kecamatan_id}
                fetchUrl={
                  `${API_URL}/wilayah/desa` +
                  `?kecamatan_id=${form.kecamatan_id}`
                }
                value={
                  form.desa_id || ""
                }
                displayValue={
                  form.desa_name || ""
                }
                valueKey="id"
                labelKey="name"
                onChange={(v, item) => {

                  if (!item || !v) {
                    onChange(
                      "desa_id",
                      "",
                    );

                    onChange(
                      "desa_name",
                      "",
                    );

                    return;
                  }

                  onChange(
                    "desa_id",
                    String(v),
                  );

                  onChange(
                    "desa_name",
                    String(item.name),
                  );
                }}
              />

            </div>

          </section>

          {/* ==================================================
              STATUS
          ================================================== */}

          <section className="space-y-5">

            <SectionTitle title="Status" />

            <CheckboxFilterItem
              label="System Aktif"
              description="Menentukan apakah identitas system sedang aktif digunakan."
              checked={form.is_active}
              onChange={(checked) =>
                onChange(
                  "is_active",
                  checked,
                )
              }
              variant="card"
              size="md"
              fullWidth
              icon={
                <ShieldCheck size={16} />
              }
              badge={{
                label: form.is_active
                  ? "Aktif"
                  : "Nonaktif",
                tone: form.is_active
                  ? "success"
                  : "neutral",
              }}
            />

          </section>

        </div>

        {error && <p role="alert" className="pb-4 text-sm text-[var(--danger)]">{error}</p>}
      </form>
    </Drawer>
  );
}
