//====================================================
// apps\web\shared\unit-features\products\AutoGenerateVariants.tsx
//====================================================

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Boxes,
  Check,
  ChevronRight,
  Layers3,
  Save,
  Sparkles,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */

type Variant = {
  price: string;
  stock: string;
  attributes: Record<string, string>;
};

interface Props {
  unitId: string;
  productId: string;
  basePath: string;
  apiEndpoint: string;
}

/* ================= PAGE ================= */

export default function AutoGenerateVariants({
  unitId,
  productId,
  basePath,
  apiEndpoint,
}: Props) {
  if (!unitId || !productId) return null;

  const router = useRouter();

  /* ================= API ================= */

  const API = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
  ).replace(/\/api$/, "");

  /* ================= ATTR INPUT ================= */

  const [colors, setColors] = useState("");
  const [sizes, setSizes] = useState("");
  const [dimensions, setDimensions] = useState("");

  /* ================= UI STATE ================= */

  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  /* ================= GENERATE ================= */

  const variants = useMemo<Variant[]>(() => {
    const colorArr = colors
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    const sizeArr = sizes
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    const dimArr = dimensions
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    const result: Variant[] = [];

    for (const c of colorArr.length ? colorArr : [""]) {
      for (const s of sizeArr.length ? sizeArr : [""]) {
        for (const d of dimArr.length ? dimArr : [""]) {
          result.push({
            price: "",
            stock: "0",
            attributes: {
              ...(c && { warna: c }),
              ...(s && { ukuran: s }),
              ...(d && { dimensi: d }),
            },
          });
        }
      }
    }

    return result;
  }, [colors, sizes, dimensions]);

  const tooManyVariants = variants.length > 100;

  const attributeSummary = useMemo(() => {
    return [
      {
        key: "warna",
        label: "Warna",
        value: colors,
        count: colors
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean).length,
      },
      {
        key: "ukuran",
        label: "Ukuran",
        value: sizes,
        count: sizes
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean).length,
      },
      {
        key: "dimensi",
        label: "Dimensi",
        value: dimensions,
        count: dimensions
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean).length,
      },
    ];
  }, [colors, sizes, dimensions]);

  const activeAttributes = attributeSummary.filter((item) => item.count > 0);

  /* ================= SAVE ================= */

  const handleSave = async () => {
    if (!variants.length || tooManyVariants) return;

    setSaving(true);

    try {
      const payload = {
        product_id: productId,
        variants: variants.map((v) => ({
          price: Number(v.price.replace(/\D/g, "")),
          stock: Number(v.stock || 0),
          is_active: true,
          attributes: v.attributes,
        })),
      };

      const res = await fetch(
        `${apiEndpoint}/${productId}/variants/bulk`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        let message = "Gagal generate variant";

        try {
          const err = await res.json();
          message = err?.message || message;
        } catch {
          // Ignore invalid JSON response.
        }

        alert(message);
        return;
      }

      router.push(`${basePath}/products/${productId}/variants`);
    } catch (error) {
      console.error("Generate variant error:", error);
      alert("Terjadi kesalahan saat generate variant");
    } finally {
      setSaving(false);
    }
  };

  /* ================= RENDER ================= */

  return (
    <div
      className="w-full px-4 pb-32 space-y-6"
      style={{ color: "var(--fg)" }}
    >
      {/* ==================================================
          HEADER
      ================================================== */}

      <PageHeader
        title="Auto Generate Variant"
        subtitle="Buat kombinasi variant produk secara otomatis"
        icon={<Sparkles size={24} />}
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ==================================================
          WORKSPACE OVERVIEW
      ================================================== */}

      <div
        className="rounded-3xl border p-5 md:p-6"
        style={{
          background:
            "linear-gradient(135deg, var(--surface), var(--surface-soft))",
          borderColor: "var(--border-soft)",
          boxShadow: "0 16px 40px rgba(15, 23, 42, 0.06)",
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                background: "var(--brand-primary-soft)",
                color: "var(--brand-primary)",
              }}
            >
              <Boxes size={22} />
            </div>

            <div>
              <div
                className="text-xs font-bold uppercase tracking-[0.16em]"
                style={{ color: "var(--brand-primary)" }}
              >
                Product Configuration
              </div>

              <h2 className="mt-1 text-lg md:text-xl font-bold">
                Konfigurasi Kombinasi Variant
              </h2>

              <p
                className="mt-1 text-sm"
                style={{ color: "var(--text-soft)" }}
              >
                Tentukan atribut yang tersedia, lalu sistem akan membentuk
                seluruh kombinasi variant secara otomatis.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 min-w-[220px]">
            <SummaryMetric
              label="Atribut"
              value={String(activeAttributes.length)}
              icon={<Layers3 size={16} />}
            />

            <SummaryMetric
              label="Variant"
              value={String(variants.length)}
              icon={<Boxes size={16} />}
              danger={tooManyVariants}
            />
          </div>
        </div>
      </div>

      {/* ==================================================
          ATTRIBUTE CONFIGURATION
      ================================================== */}

      <Section
        number="01"
        title="Atribut Variant"
        description="Masukkan nilai atribut dipisahkan dengan koma."
        icon={<Layers3 size={19} />}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <AttributeField
            label="Warna"
            placeholder="Merah, Hitam, Biru"
            value={colors}
            count={
              attributeSummary.find((item) => item.key === "warna")?.count || 0
            }
            onChange={(value) => setColors(String(value))}
          />

          <AttributeField
            label="Ukuran"
            placeholder="S, M, L"
            value={sizes}
            count={
              attributeSummary.find((item) => item.key === "ukuran")?.count || 0
            }
            onChange={(value) => setSizes(String(value))}
          />

          <AttributeField
            label="Dimensi"
            placeholder="1x1x3, 1x2x3"
            value={dimensions}
            count={
              attributeSummary.find((item) => item.key === "dimensi")?.count ||
              0
            }
            onChange={(value) => setDimensions(String(value))}
          />
        </div>

        <div
          className="rounded-2xl border p-4 flex items-start gap-3"
          style={{
            background: "var(--surface-soft)",
            borderColor: "var(--border-soft)",
          }}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: "var(--brand-primary-soft)",
              color: "var(--brand-primary)",
            }}
          >
            <Sparkles size={16} />
          </div>

          <div>
            <div className="text-sm font-semibold">
              Cara kerja generator
            </div>

            <p
              className="text-xs leading-5 mt-1"
              style={{ color: "var(--text-soft)" }}
            >
              Setiap nilai akan dikombinasikan dengan atribut lainnya. Contoh:
              3 warna × 3 ukuran akan menghasilkan 9 variant.
            </p>
          </div>
        </div>
      </Section>

      {/* ==================================================
          PREVIEW
      ================================================== */}

      <Section
        number="02"
        title={`Preview Variant (${variants.length})`}
        description="Periksa kombinasi yang akan dibuat sebelum disimpan."
        icon={<Boxes size={19} />}
      >
        {variants.length === 0 ? (
          <EmptyPreview />
        ) : (
          <div className="space-y-3">
            {tooManyVariants && (
              <div
                className="rounded-2xl border p-4 flex items-start gap-3"
                style={{
                  background: "rgba(245, 158, 11, 0.08)",
                  borderColor: "rgba(245, 158, 11, 0.25)",
                }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background: "rgba(245, 158, 11, 0.14)",
                    color: "#d97706",
                  }}
                >
                  <AlertTriangle size={17} />
                </div>

                <div>
                  <div
                    className="text-sm font-semibold"
                    style={{ color: "#b45309" }}
                  >
                    Kombinasi terlalu banyak
                  </div>

                  <p
                    className="text-xs leading-5 mt-1"
                    style={{ color: "var(--text-soft)" }}
                  >
                    Saat ini terdapat {variants.length} variant. Maksimal
                    kombinasi yang dapat digenerate sekaligus adalah 100.
                  </p>
                </div>
              </div>
            )}

            <div
              className="rounded-2xl border overflow-hidden"
              style={{
                borderColor: "var(--border-soft)",
                background: "var(--surface)",
              }}
            >
              <div
                className="px-4 py-3 border-b flex items-center justify-between"
                style={{
                  borderColor: "var(--border-soft)",
                  background: "var(--surface-soft)",
                }}
              >
                <div>
                  <div className="text-sm font-semibold">
                    Daftar Kombinasi
                  </div>

                  <div
                    className="text-xs mt-0.5"
                    style={{ color: "var(--text-soft)" }}
                  >
                    Menampilkan seluruh kombinasi yang akan dibuat
                  </div>
                </div>

                <div
                  className="px-2.5 py-1 rounded-lg text-xs font-bold"
                  style={{
                    background: "var(--brand-primary-soft)",
                    color: "var(--brand-primary)",
                  }}
                >
                  {variants.length} item
                </div>
              </div>

              <div className="max-h-[360px] overflow-auto">
                {variants.map((variant, index) => (
                  <div
                    key={index}
                    className="px-4 py-3 flex items-center justify-between gap-4 border-b last:border-b-0"
                    style={{
                      borderColor: "var(--border-soft)",
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                        style={{
                          background: "var(--surface-soft)",
                          color: "var(--text-soft)",
                        }}
                      >
                        {index + 1}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap gap-1.5">
                          {Object.entries(variant.attributes).map(
                            ([key, value]) => (
                              <span
                                key={`${key}-${value}`}
                                className="inline-flex items-center rounded-lg px-2 py-1 text-xs font-medium"
                                style={{
                                  background: "var(--brand-primary-soft)",
                                  color: "var(--brand-primary)",
                                }}
                              >
                                {value}
                              </span>
                            )
                          )}

                          {!Object.keys(variant.attributes).length && (
                            <span
                              className="text-sm font-medium"
                              style={{ color: "var(--text-soft)" }}
                            >
                              Variant Default
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div
                      className="hidden sm:flex items-center gap-2 shrink-0 text-xs"
                      style={{ color: "var(--text-soft)" }}
                    >
                      <Check size={14} />
                      Siap dibuat
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Section>

      {/* ==================================================
          REVIEW
      ================================================== */}

      <Section
        number="03"
        title="Review Generate"
        description="Ringkasan konfigurasi sebelum variant disimpan."
        icon={<Check size={19} />}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {attributeSummary.map((item) => (
            <ReviewCard
              key={item.key}
              label={item.label}
              value={item.value || "Tidak digunakan"}
              count={item.count}
            />
          ))}
        </div>

        <div
          className="rounded-2xl border p-4 flex items-center justify-between gap-4"
          style={{
            background: "var(--surface-soft)",
            borderColor: "var(--border-soft)",
          }}
        >
          <div>
            <div className="text-sm font-semibold">
              Total variant yang akan dibuat
            </div>

            <div
              className="text-xs mt-1"
              style={{ color: "var(--text-soft)" }}
            >
              Setiap variant akan disimpan sebagai variant aktif dengan stok
              awal 0.
            </div>
          </div>

          <div
            className="text-2xl font-bold shrink-0"
            style={{
              color: tooManyVariants
                ? "#d97706"
                : "var(--brand-primary)",
            }}
          >
            {variants.length}
          </div>
        </div>
      </Section>

      {/* ==================================================
          STICKY ACTION BAR
      ================================================== */}

      <div
        className="fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-xl"
        style={{
          background: "color-mix(in srgb, var(--surface) 92%, transparent)",
          borderColor: "var(--border-soft)",
        }}
      >
        <div className="max-w-[1600px] mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  background: tooManyVariants
                    ? "rgba(245, 158, 11, 0.12)"
                    : "var(--brand-primary-soft)",
                  color: tooManyVariants
                    ? "#d97706"
                    : "var(--brand-primary)",
                }}
              >
                {tooManyVariants ? (
                  <AlertTriangle size={17} />
                ) : (
                  <Boxes size={17} />
                )}
              </div>

              <div className="min-w-0">
                <div className="text-sm font-semibold">
                  {variants.length} variant siap digenerate
                </div>

                <div
                  className="text-xs truncate"
                  style={{ color: "var(--text-soft)" }}
                >
                  {tooManyVariants
                    ? "Kurangi kombinasi atribut sebelum menyimpan."
                    : "Periksa preview lalu lanjutkan generate."}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <ActionButton
                variant="outline"
                onClick={() => router.back()}
              >
                Batal
              </ActionButton>

              <ActionButton
                variant="primary"
                icon={Save}
                loading={saving}
                disabled={!variants.length || tooManyVariants}
                onClick={() => setConfirmOpen(true)}
              >
                Generate & Simpan
              </ActionButton>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================
          CONFIRMATION MODAL
      ================================================== */}

      <BaseModal
        open={confirmOpen}
        onClose={() => {
          if (!saving) setConfirmOpen(false);
        }}
        title="Konfirmasi Generate Variant"
      >
        <div className="space-y-5">
          <div
            className="rounded-2xl border p-4 flex items-start gap-3"
            style={{
              background: "var(--brand-primary-soft)",
              borderColor: "var(--border-soft)",
            }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: "var(--surface)",
                color: "var(--brand-primary)",
              }}
            >
              <Sparkles size={18} />
            </div>

            <div>
              <div className="text-sm font-semibold">
                Siap membuat {variants.length} variant
              </div>

              <p
                className="text-xs leading-5 mt-1"
                style={{ color: "var(--text-soft)" }}
              >
                Semua kombinasi pada preview akan disimpan sebagai variant
                aktif.
              </p>
            </div>
          </div>

          <div
            className="grid grid-cols-2 gap-3 rounded-2xl border p-4"
            style={{
              background: "var(--surface-soft)",
              borderColor: "var(--border-soft)",
            }}
          >
            <div>
              <div
                className="text-xs"
                style={{ color: "var(--text-soft)" }}
              >
                Jumlah Variant
              </div>

              <div className="text-lg font-bold mt-1">
                {variants.length}
              </div>
            </div>

            <div>
              <div
                className="text-xs"
                style={{ color: "var(--text-soft)" }}
              >
                Status
              </div>

              <div
                className="text-sm font-semibold mt-1 flex items-center gap-1.5"
                style={{ color: "var(--brand-primary)" }}
              >
                <Check size={14} />
                Siap disimpan
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <ActionButton
              variant="outline"
              disabled={saving}
              onClick={() => setConfirmOpen(false)}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="primary"
              icon={Save}
              loading={saving}
              onClick={() => {
                setConfirmOpen(false);
                handleSave();
              }}
            >
              Ya, Generate
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}

/* =====================================================
   SECTION
===================================================== */

function Section({
  number,
  title,
  description,
  icon,
  children,
}: {
  number: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      className="rounded-3xl border p-5 md:p-6 space-y-5"
      style={{
        background: "var(--surface)",
        borderColor: "var(--border-soft)",
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.04)",
      }}
    >
      <div className="flex items-start gap-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background: "var(--brand-primary-soft)",
            color: "var(--brand-primary)",
          }}
        >
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className="text-[10px] font-bold tracking-[0.16em]"
              style={{ color: "var(--brand-primary)" }}
            >
              {number}
            </span>

            <ChevronRight
              size={12}
              style={{ color: "var(--text-soft)" }}
            />

            <h3 className="text-base md:text-lg font-bold">
              {title}
            </h3>
          </div>

          <p
            className="text-xs md:text-sm mt-1"
            style={{ color: "var(--text-soft)" }}
          >
            {description}
          </p>
        </div>
      </div>

      <div>{children}</div>
    </section>
  );
}

/* =====================================================
   ATTRIBUTE FIELD
===================================================== */

function AttributeField({
  label,
  placeholder,
  value,
  count,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  count: number;
  onChange: (value: string | number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold">{label}</span>

        <span
          className="text-[10px] font-bold px-2 py-1 rounded-lg"
          style={{
            background:
              count > 0
                ? "var(--brand-primary-soft)"
                : "var(--surface-soft)",
            color:
              count > 0
                ? "var(--brand-primary)"
                : "var(--text-soft)",
          }}
        >
          {count} nilai
        </span>
      </div>

      <TextInput
        label=""
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />

      <p
        className="text-[11px] leading-4"
        style={{ color: "var(--text-soft)" }}
      >
        Pisahkan beberapa nilai dengan koma.
      </p>
    </div>
  );
}

/* =====================================================
   SUMMARY METRIC
===================================================== */

function SummaryMetric({
  label,
  value,
  icon,
  danger = false,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <div
      className="rounded-2xl border p-3"
      style={{
        background: "var(--surface)",
        borderColor: danger
          ? "rgba(245, 158, 11, 0.3)"
          : "var(--border-soft)",
      }}
    >
      <div
        className="flex items-center gap-1.5 text-xs"
        style={{
          color: danger ? "#d97706" : "var(--text-soft)",
        }}
      >
        {icon}
        {label}
      </div>

      <div
        className="text-xl font-bold mt-1"
        style={{
          color: danger ? "#d97706" : "var(--fg)",
        }}
      >
        {value}
      </div>
    </div>
  );
}

/* =====================================================
   REVIEW CARD
===================================================== */

function ReviewCard({
  label,
  value,
  count,
}: {
  label: string;
  value: string;
  count: number;
}) {
  return (
    <div
      className="rounded-2xl border p-4"
      style={{
        background: "var(--surface-soft)",
        borderColor: "var(--border-soft)",
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className="text-xs font-semibold"
          style={{ color: "var(--text-soft)" }}
        >
          {label}
        </span>

        <span
          className="text-[10px] font-bold px-2 py-1 rounded-lg"
          style={{
            background:
              count > 0
                ? "var(--brand-primary-soft)"
                : "var(--surface)",
            color:
              count > 0
                ? "var(--brand-primary)"
                : "var(--text-soft)",
          }}
        >
          {count}
        </span>
      </div>

      <div className="text-sm font-semibold mt-3 truncate">
        {value}
      </div>
    </div>
  );
}

/* =====================================================
   EMPTY PREVIEW
===================================================== */

function EmptyPreview() {
  return (
    <div
      className="rounded-2xl border border-dashed p-8 text-center"
      style={{
        borderColor: "var(--border-soft)",
        background: "var(--surface-soft)",
      }}
    >
      <div
        className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
        style={{
          background: "var(--brand-primary-soft)",
          color: "var(--brand-primary)",
        }}
      >
        <Layers3 size={21} />
      </div>

      <div className="mt-4 text-sm font-semibold">
        Belum ada kombinasi variant
      </div>

      <p
        className="text-xs mt-1 max-w-sm mx-auto leading-5"
        style={{ color: "var(--text-soft)" }}
      >
        Masukkan minimal satu nilai atribut seperti warna, ukuran, atau
        dimensi untuk mulai membuat kombinasi.
      </p>
    </div>
  );
}