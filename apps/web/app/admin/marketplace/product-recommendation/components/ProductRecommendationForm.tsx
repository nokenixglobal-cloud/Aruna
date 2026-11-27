// ======================================================
// apps\web\app\admin\marketplace\product-recommendation\components\ProductRecommendationForm.tsx
// ======================================================

"use client";

import {
  Hash,
  ListOrdered,
  Settings2,
  Sparkles,
  Tag,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import Drawer from "@/components/Drawer";
import TextInput from "@/components/ui/forms/TextInput";

import {
  useTheme,
} from "@/components/ui/theme/ThemeProvider";

import type {
  ProductRecommendationType,
} from "../types/ProductRecommendation.types";

// =====================================================
// TYPES
// =====================================================

type ProductRecommendationFormProps = {
  open: boolean;
  onClose: () => void;

  loading: boolean;

  editId: string | null;

  name: string;
  code: string;
  recommendationType: ProductRecommendationType;
  itemLimit: number;
  sortOrder: number;
  isActive: boolean;

  onNameChange: (
    value: string,
  ) => void;

  onCodeChange: (
    value: string,
  ) => void;

  onRecommendationTypeChange: (
    value: ProductRecommendationType,
  ) => void;

  onItemLimitChange: (
    value: number,
  ) => void;

  onSortOrderChange: (
    value: number,
  ) => void;

  onIsActiveChange: (
    value: boolean,
  ) => void;

  onSave: () => void;
};

// =====================================================
// TYPE OPTIONS
// =====================================================

const TYPE_OPTIONS: {
  value: ProductRecommendationType;
  label: string;
  description: string;
}[] = [
  {
    value: "SIMILAR",
    label: "Produk Serupa",
    description:
      "Menampilkan produk yang memiliki kemiripan dengan produk yang sedang dilihat.",
  },
  {
    value: "BEST_SELLING",
    label: "Produk Terlaris",
    description:
      "Menampilkan produk berdasarkan performa penjualan.",
  },
  {
    value: "POPULAR",
    label: "Produk Populer",
    description:
      "Menampilkan produk yang paling populer di marketplace.",
  },
  {
    value: "NEWEST",
    label: "Produk Terbaru",
    description:
      "Menampilkan produk yang baru ditambahkan.",
  },
  {
    value: "PROMO",
    label: "Produk Promo",
    description:
      "Menampilkan produk yang sedang memiliki promo.",
  },
  {
    value: "ADMIN_PICK",
    label: "Pilihan Admin",
    description:
      "Produk dipilih dan diurutkan secara manual oleh Super Admin.",
  },
];

// =====================================================
// COMPONENT
// =====================================================

export default function ProductRecommendationForm({
  open,
  onClose,
  loading,
  editId,

  name,
  code,
  recommendationType,
  itemLimit,
  sortOrder,
  isActive,

  onNameChange,
  onCodeChange,
  onRecommendationTypeChange,
  onItemLimitChange,
  onSortOrderChange,
  onIsActiveChange,

  onSave,
}: ProductRecommendationFormProps) {
  const { palette } = useTheme();

  const disabled =
    loading ||
    !name.trim() ||
    !code.trim() ||
    itemLimit < 1 ||
    itemLimit > 100;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        editId
          ? "Edit Rekomendasi"
          : "Tambah Rekomendasi"
      }
      description="Atur metode dan parameter rekomendasi produk marketplace."
      size="lg"
      closeOnOverlayClick={!loading}
      closeOnEscape={!loading}
      contentClassName="
        px-4
        pb-6
        pt-4
        sm:px-5
      "
      footer={
        <div className="flex gap-2">
          <ActionButton
            variant="outline"
            className="flex-1 justify-center"
            disabled={loading}
            onClick={onClose}
          >
            Tutup
          </ActionButton>

          <ActionButton
            variant="primary"
            className="flex-1 justify-center"
            loading={loading}
            disabled={disabled}
            onClick={onSave}
          >
            {editId
              ? "Simpan Perubahan"
              : "Simpan Pengaturan"}
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-5">

        {/* =================================================
            FORM HEADER
        ================================================= */}

        <div
          className="
            flex
            items-center
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <div
            className="
              flex
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              rounded-2xl
              text-white
              shadow-lg
            "
            style={{
              background:
                `linear-gradient(
                  135deg,
                  ${palette.primary},
                  ${palette.secondary}
                )`,
            }}
          >
            <Sparkles size={19} />
          </div>

          <div className="min-w-0">
            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {editId
                ? "Perbarui Pengaturan"
                : "Pengaturan Baru"}
            </p>

            <p
              className="
                mt-0.5
                text-[11px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Tentukan bagaimana produk
              direkomendasikan kepada pengguna.
            </p>
          </div>
        </div>

        {/* =================================================
            BASIC FIELDS
        ================================================= */}

        <div className="space-y-5">
          <TextInput
            label="Nama"
            value={name}
            placeholder="Contoh: Produk Serupa"
            iconLeft={<Tag size={17} />}
            required
            onChange={onNameChange}
          />

          <TextInput
            label="Kode"
            value={code}
            placeholder="Contoh: SIMILAR_PRODUCTS"
            iconLeft={<Hash size={17} />}
            required
            onChange={onCodeChange}
          />
        </div>

        {/* =================================================
            RECOMMENDATION TYPE
        ================================================= */}

        <div className="space-y-2">
          <div
            className="
              flex
              items-center
              gap-2
              text-xs
              font-semibold
              text-[var(--fg)]
            "
          >
            <Settings2 size={15} />
            Metode Rekomendasi
          </div>

          <div className="space-y-2">
            {TYPE_OPTIONS.map((option) => {
              const selected =
                recommendationType ===
                option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    onRecommendationTypeChange(
                      option.value,
                    )
                  }
                  className={`
                    w-full
                    rounded-2xl
                    border
                    p-3
                    text-left
                    transition-all
                    ${
                      selected
                        ? "border-[var(--primary)] bg-[var(--brand-primary-soft)]"
                        : "border-[var(--border-soft)] bg-[var(--card)] hover:bg-[var(--surface-soft)]"
                    }
                    ${
                      loading
                        ? "cursor-not-allowed opacity-60"
                        : ""
                    }
                  `}
                >
                  <div
                    className="
                      flex
                      items-center
                      gap-3
                    "
                  >
                    <span
                      className={`
                        flex
                        h-4
                        w-4
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        border
                        ${
                          selected
                            ? "border-[var(--primary)]"
                            : "border-[var(--text-soft)]"
                        }
                      `}
                    >
                      {selected && (
                        <span
                          className="
                            h-2
                            w-2
                            rounded-full
                            bg-[var(--primary)]
                          "
                        />
                      )}
                    </span>

                    <div className="min-w-0">
                      <p
                        className="
                          text-xs
                          font-semibold
                          text-[var(--fg)]
                        "
                      >
                        {option.label}
                      </p>

                      <p
                        className="
                          mt-0.5
                          text-[10px]
                          leading-4
                          text-[var(--text-soft)]
                        "
                      >
                        {option.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* =================================================
            LIMIT & SORT
        ================================================= */}

        <div
          className="
            grid
            grid-cols-1
            gap-4
            sm:grid-cols-2
          "
        >
          <TextInput
            label="Jumlah Produk"
            type="number"
            value={String(itemLimit)}
            placeholder="8"
            iconLeft={
              <ListOrdered size={17} />
            }
            onChange={(value) =>
              onItemLimitChange(
                Number(value),
              )
            }
          />

          <TextInput
            label="Prioritas"
            type="number"
            value={String(sortOrder)}
            placeholder="0"
            iconLeft={
              <ListOrdered size={17} />
            }
            onChange={(value) =>
              onSortOrderChange(
                Number(value),
              )
            }
          />
        </div>

        {/* =================================================
            STATUS
        ================================================= */}

        <button
          type="button"
          disabled={loading}
          onClick={() =>
            onIsActiveChange(!isActive)
          }
          className={`
            flex
            w-full
            items-center
            justify-between
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            py-3
            text-left
            ${
              loading
                ? "cursor-not-allowed opacity-60"
                : ""
            }
          `}
        >
          <div>
            <p
              className="
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              Aktifkan Pengaturan
            </p>

            <p
              className="
                mt-0.5
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Gunakan pengaturan ini di
              marketplace.
            </p>
          </div>

          <span
            className={`
              relative
              h-6
              w-11
              rounded-full
              transition-colors
              ${
                isActive
                  ? "bg-[var(--primary)]"
                  : "bg-[var(--border-soft)]"
              }
            `}
          >
            <span
              className={`
                absolute
                top-1
                h-4
                w-4
                rounded-full
                bg-white
                shadow
                transition-transform
                ${
                  isActive
                    ? "translate-x-6"
                    : "translate-x-1"
                }
              `}
            />
          </span>
        </button>

        {/* =================================================
            ADMIN PICK NOTE
        ================================================= */}

        {recommendationType ===
          "ADMIN_PICK" && (
          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <p
              className="
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              Pilihan Admin
            </p>

            <p
              className="
                mt-1
                text-[10px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Produk yang dipilih secara manual
              akan dikonfigurasi setelah pengaturan
              ini disimpan.
            </p>
          </div>
        )}

      </div>
    </Drawer>
  );
}

