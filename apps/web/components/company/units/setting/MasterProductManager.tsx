//===================================================================
// apps\web\components\company\units\setting\MasterProductManager.tsx
//===================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Package,
  Plus,
  Power,
  Search,
  Trash2,
  X,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

/* ================= TYPES ================= */

type Category = {
  id: string;
  name: string;
};

type TypeItem = {
  id: string;
  name: string;
  product_category_id: string;
};

type UnitItem = {
  value: string;
  label: string;
};

type ProductItem = {
  id: string;
  name: string;
  category_id: string;
  type_id: string;
  product_unit_id: string;
  is_active?: boolean;
};

interface Props {
  unitId: string;
}

/* ================= COMPONENT ================= */

export default function MasterProductManager({ unitId }: Props) {
  const router = useRouter();

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  /* ================= STATE ================= */

  const [categories, setCategories] = useState<Category[]>([]);
  const [types, setTypes] = useState<TypeItem[]>([]);
  const [units, setUnits] = useState<UnitItem[]>([]);
  const [rows, setRows] = useState<ProductItem[]>([]);

  const [keyword, setKeyword] = useState("");
  const [openForm, setOpenForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const [form, setForm] = useState({
    category_id: "",
    type_id: "",
    name: "",
    product_unit_id: "",
  });

  /* ================= HELPERS ================= */

  const setValue = (key: keyof typeof form, val: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: val,
      ...(key === "category_id"
        ? {
            type_id: "",
          }
        : {}),
    }));
  };

  const resetForm = () => {
    setForm({
      category_id: "",
      type_id: "",
      name: "",
      product_unit_id: "",
    });
  };

  const extractData = (payload: any) => {
    if (Array.isArray(payload)) return payload;
    return Array.isArray(payload?.data) ? payload.data : [];
  };

  /* ================= LOAD ================= */

  const loadAll = async () => {
    if (!unitId) return;

    try {
      setLoading(true);

      const [categoryRes, typeRes, unitRes, productRes] =
        await Promise.all([
          fetch(
            `${API}/marketplace/product-categories/unit/${unitId}`,
            {
              credentials: "include",
              cache: "no-store",
            }
          ),
          fetch(
            `${API}/marketplace/product-types/unit/${unitId}`,
            {
              credentials: "include",
              cache: "no-store",
            }
          ),
          fetch(
            `${API}/tenant/unit/${unitId}/product-units/configuration`,
            {
              credentials: "include",
              cache: "no-store",
            }
          ),
          fetch(
            `${API}/tenant/unit/${unitId}/master-products`,
            {
              credentials: "include",
              cache: "no-store",
            }
          ),
        ]);

      if (
        !categoryRes.ok ||
        !typeRes.ok ||
        !unitRes.ok ||
        !productRes.ok
      ) {
        throw new Error("Gagal memuat data master produk.");
      }

      const [categoryJson, typeJson, unitJson, productJson] =
        await Promise.all([
          categoryRes.json(),
          typeRes.json(),
          unitRes.json(),
          productRes.json(),
        ]);

      const categoryData = extractData(categoryJson);
      const typeData = extractData(typeJson);
      const unitData = extractData(unitJson);
      const productData = extractData(productJson);

      setCategories(categoryData);
      setTypes(typeData);

      setUnits(
        unitData.map((x: any) => ({
          value: String(
            x.product_unit_id ||
              x.product_unit?.id ||
              x.id ||
              ""
          ),
          label:
            x.product_unit?.name ||
            x.name ||
            x.product_unit?.symbol ||
            "-",
        }))
      );

      setRows(productData);
    } catch (error) {
      console.error("Load master product error:", error);

      setCategories([]);
      setTypes([]);
      setUnits([]);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (unitId) {
      loadAll();
    }
  }, [unitId]);

  /* ================= FILTER ================= */

  const filteredTypes = useMemo(() => {
    return types.filter(
      (item) =>
        String(item.product_category_id) ===
        String(form.category_id)
    );
  }, [types, form.category_id]);

  const filteredRows = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    if (!search) return rows;

    return rows.filter((item) => {
      const category = categories.find(
        (x) => String(x.id) === String(item.category_id)
      );

      const type = types.find(
        (x) => String(x.id) === String(item.type_id)
      );

      const unit = units.find(
        (x) =>
          String(x.value) === String(item.product_unit_id)
      );

      return [
        item.name,
        category?.name,
        type?.name,
        unit?.label,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(search)
        );
    });
  }, [rows, keyword, categories, types, units]);

  const activeCount = useMemo(
    () =>
      rows.filter((item) => item.is_active !== false).length,
    [rows]
  );

  /* ================= SAVE ================= */

  const handleSave = async () => {
    if (saving) return;

    if (!form.category_id) {
      alert("Silakan pilih kategori produk.");
      return;
    }

    if (!form.type_id) {
      alert("Silakan pilih jenis produk.");
      return;
    }

    if (!form.name.trim()) {
      alert("Nama produk wajib diisi.");
      return;
    }

    if (!form.product_unit_id) {
      alert("Silakan pilih satuan produk.");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch(
        `${API}/tenant/unit/${unitId}/master-products`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            name: form.name.trim(),
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Gagal menyimpan data produk.");
      }

      resetForm();
      setOpenForm(false);

      await loadAll();
    } catch (error) {
      console.error("Save master product error:", error);
      alert("Gagal menyimpan data produk.");
    } finally {
      setSaving(false);
    }
  };

  /* ================= TOGGLE ================= */

  const handleToggle = async (row: ProductItem) => {
    if (actionId) return;

    const nextValue = row.is_active === false;

    try {
      setActionId(row.id);

      const res = await fetch(
        `${API}/tenant/unit/${unitId}/master-products/${row.id}/toggle`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            is_active: nextValue,
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Gagal mengubah status produk.");
      }

      setRows((prev) =>
        prev.map((item) =>
          item.id === row.id
            ? {
                ...item,
                is_active: nextValue,
              }
            : item
        )
      );
    } catch (error) {
      console.error("Toggle product error:", error);
      alert("Gagal mengubah status produk.");
    } finally {
      setActionId(null);
    }
  };

  /* ================= DELETE ================= */

  const handleDelete = async (row: ProductItem) => {
    if (actionId) return;

    const confirmed = window.confirm(
      `Hapus produk "${row.name}"? Tindakan ini tidak dapat dibatalkan.`
    );

    if (!confirmed) return;

    try {
      setActionId(row.id);

      const res = await fetch(
        `${API}/tenant/unit/${unitId}/master-products/${row.id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!res.ok) {
        throw new Error("Gagal menghapus produk.");
      }

      setRows((prev) =>
        prev.filter((item) => item.id !== row.id)
      );
    } catch (error) {
      console.error("Delete product error:", error);
      alert("Gagal menghapus produk.");
    } finally {
      setActionId(null);
    }
  };

  /* ================= UI ================= */

  return (
    <div className="space-y-6 pb-28">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <PageHeader
        title="Master Produk"
        subtitle="Kelola item ternak, pakan, obat, vaksin dan lainnya"
        icon={<Package size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={<ArrowLeft size={18} />}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ============================================================
          SUMMARY
      ============================================================ */}

      <div className="grid gap-4 sm:grid-cols-3">
        <GlassCard className="rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 items-center justify-center
                rounded-xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <Package size={19} />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                Total Produk
              </p>

              <p className="mt-1 text-xl font-semibold text-[var(--fg)]">
                {rows.length}
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 items-center justify-center
                rounded-xl
                border
                border-emerald-200/60
                bg-emerald-50
                text-emerald-600
                dark:border-emerald-900/50
                dark:bg-emerald-950/30
                dark:text-emerald-400
              "
            >
              <CheckCircle2 size={19} />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                Aktif
              </p>

              <p className="mt-1 text-xl font-semibold text-[var(--fg)]">
                {activeCount}
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 items-center justify-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                text-[var(--text-soft)]
              "
            >
              <BoxesIcon />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                Kategori
              </p>

              <p className="mt-1 text-xl font-semibold text-[var(--fg)]">
                {categories.length}
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* ============================================================
          ADD BUTTON
      ============================================================ */}

      {!openForm && (
        <div className="flex justify-end">
          <ActionButton
            icon={<Plus size={18} />}
            onClick={() => setOpenForm(true)}
          >
            Tambah Produk
          </ActionButton>
        </div>
      )}

      {/* ============================================================
          FORM
      ============================================================ */}

      {openForm && (
        <GlassCard
          className="
            overflow-hidden
            rounded-3xl
            p-6
            md:p-7
          "
        >
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[var(--fg)]">
                  Tambah Produk
                </h2>

                <p className="mt-1 text-sm text-[var(--text-soft)]">
                  Tambahkan produk baru ke master produk unit ini.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setOpenForm(false);
                }}
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  text-[var(--text-soft)]
                  transition
                  hover:text-[var(--fg)]
                "
                aria-label="Tutup form"
              >
                <X size={17} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-4">
              <SearchableSelect
                label="Kategori"
                options={categories.map((item) => ({
                  value: item.id,
                  label: item.name,
                }))}
                value={form.category_id}
                onChange={(value: any) =>
                  setValue("category_id", String(value))
                }
              />

              <SearchableSelect
                label="Jenis"
                options={filteredTypes.map((item) => ({
                  value: item.id,
                  label: item.name,
                }))}
                value={form.type_id}
                onChange={(value: any) =>
                  setValue("type_id", String(value))
                }
              />

              <TextInput
                label="Nama Produk"
                value={form.name}
                onChange={(value: any) =>
                  setValue(
                    "name",
                    value?.target?.value ?? value
                  )
                }
                placeholder="Contoh: Pakan Starter"
              />

              <SearchableSelect
                label="Satuan"
                options={units}
                value={form.product_unit_id}
                onChange={(value: any) =>
                  setValue(
                    "product_unit_id",
                    String(value)
                  )
                }
              />
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-[var(--border-soft)] pt-5 sm:flex-row sm:justify-end">
              <ActionButton
                variant="outline"
                onClick={() => {
                  resetForm();
                  setOpenForm(false);
                }}
                disabled={saving}
              >
                Batal
              </ActionButton>

              <ActionButton
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "Menyimpan..." : "Simpan Produk"}
              </ActionButton>
            </div>
          </div>
        </GlassCard>
      )}

      {/* ============================================================
          TABLE
      ============================================================ */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
        "
      >
        {/* TOOLBAR */}

        <div
          className="
            flex
            flex-col
            gap-4
            border-b
            border-[var(--border-soft)]
            p-5
            md:flex-row
            md:items-center
            md:justify-between
            md:p-6
          "
        >
          <div>
            <h2 className="text-base font-semibold text-[var(--fg)]">
              Daftar Produk
            </h2>

            <p className="mt-1 text-xs text-[var(--text-soft)]">
              {filteredRows.length} produk ditampilkan
              {keyword ? ` untuk "${keyword}"` : ""}
            </p>
          </div>

          <div className="w-full md:max-w-sm">
            <TextInput
              placeholder="Cari nama, kategori, jenis..."
              value={keyword}
              onChange={(value: any) =>
                setKeyword(
                  value?.target?.value ?? value
                )
              }
              icon={<Search size={18} />}
            />
          </div>
        </div>

        {/* TABLE */}

        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="
                    h-14
                    animate-pulse
                    rounded-2xl
                    bg-[var(--surface-soft)]
                  "
                />
              ))}
            </div>
          ) : (
            <table className="w-full min-w-[950px] text-sm">
              <thead>
                <tr className="border-b border-[var(--border-soft)] bg-[var(--surface-soft)]">
                  <th className="w-[70px] px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)]">
                    No
                  </th>

                  <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)]">
                    Nama Produk
                  </th>

                  <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)]">
                    Kategori
                  </th>

                  <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)]">
                    Jenis
                  </th>

                  <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)]">
                    Satuan
                  </th>

                  <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)]">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredRows.map((row, index) => {
                  const category = categories.find(
                    (item) =>
                      String(item.id) ===
                      String(row.category_id)
                  );

                  const type = types.find(
                    (item) =>
                      String(item.id) ===
                      String(row.type_id)
                  );

                  const unit = units.find(
                    (item) =>
                      String(item.value) ===
                      String(row.product_unit_id)
                  );

                  const isActive = row.is_active !== false;
                  const isProcessing = actionId === row.id;

                  return (
                    <tr
                      key={row.id}
                      className="
                        border-b
                        border-[var(--border-soft)]
                        transition-colors
                        last:border-b-0
                        hover:bg-[var(--surface-soft)]
                      "
                    >
                      <td className="px-5 py-4 align-middle text-xs text-[var(--text-soft)]">
                        {index + 1}
                      </td>

                      <td className="px-5 py-4 align-middle">
                        <div className="flex items-center gap-3">
                          <RowActionMenu
                            actions={[
                              {
                                label: isActive
                                  ? "Nonaktifkan"
                                  : "Aktifkan",
                                icon: (
                                  <Power size={16} />
                                ),
                                onClick: () =>
                                  handleToggle(row),
                              },
                              {
                                label: "Hapus",
                                danger: true,
                                icon: (
                                  <Trash2 size={16} />
                                ),
                                onClick: () =>
                                  handleDelete(row),
                              },
                            ]}
                          />

                          <div className="min-w-0">
                            <p className="truncate font-medium text-[var(--fg)]">
                              {row.name}
                            </p>

                            <p className="mt-0.5 text-[11px] text-[var(--text-soft)]">
                              ID: {row.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 align-middle text-[var(--text-soft)]">
                        {category?.name || "-"}
                      </td>

                      <td className="px-5 py-4 align-middle text-[var(--text-soft)]">
                        {type?.name || "-"}
                      </td>

                      <td className="px-5 py-4 align-middle">
                        <span className="inline-flex rounded-lg bg-[var(--surface-soft)] px-2.5 py-1 text-xs font-medium text-[var(--fg)]">
                          {unit?.label || "-"}
                        </span>
                      </td>

                      <td className="px-5 py-4 align-middle">
                        <div className="flex items-center gap-2">
                          <StatusPill active={isActive} />

                          {isProcessing && (
                            <span className="text-[11px] text-[var(--text-soft)]">
                              Memproses...
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-14">
                      <div className="flex flex-col items-center justify-center text-center">
                        <div
                          className="
                            flex
                            h-12
                            w-12
                            items-center
                            justify-center
                            rounded-2xl
                            border
                            border-[var(--border-soft)]
                            bg-[var(--surface-soft)]
                            text-[var(--text-soft)]
                          "
                        >
                          <Package size={21} />
                        </div>

                        <h3 className="mt-4 text-sm font-semibold text-[var(--fg)]">
                          {keyword
                            ? "Produk tidak ditemukan"
                            : "Belum ada produk"}
                        </h3>

                        <p className="mt-1 max-w-sm text-xs leading-5 text-[var(--text-soft)]">
                          {keyword
                            ? "Coba gunakan kata kunci lain untuk mencari produk."
                            : "Tambahkan produk pertama untuk mulai mengelola master produk unit ini."}
                        </p>

                        {!keyword && !openForm && (
                          <ActionButton
                            className="mt-5"
                            icon={<Plus size={17} />}
                            onClick={() =>
                              setOpenForm(true)
                            }
                          >
                            Tambah Produk
                          </ActionButton>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

/* ================= SMALL ICON ================= */

function BoxesIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m21 8-9-5-9 5 9 5 9-5Z" />
      <path d="m3 8 9 5 9-5" />
      <path d="M3 8v8l9 5 9-5V8" />
      <path d="M12 13v8" />
    </svg>
  );
}