//====================================================================
// apps\web\components\company\units\setting\ProductOutflowMethods.tsx
//====================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Power,
  Trash2,
  Plus,
  PackageOpen,
  CheckCircle2,
  Layers3,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import TextInput from "@/components/ui/forms/TextInput";

/* ================= TYPES ================= */

type Item = {
  id: string;
  code: string;
  name: string;
  description?: string;
  is_active: boolean;
};

interface Props {
  unitId: string;
  showHeader?: boolean;
}

/* ================= COMPONENT ================= */

export default function ProductOutflowMethods({
  unitId,
  showHeader = true,
}: Props) {
  const router = useRouter();

  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  /* ================= STATE ================= */

  const [rows, setRows] = useState<Item[]>([]);
  const [openList, setOpenList] = useState(true);
  const [openForm, setOpenForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  /* ================= DERIVED ================= */

  const activeCount = useMemo(
    () => rows.filter((row) => row.is_active).length,
    [rows]
  );

  const inactiveCount = useMemo(
    () => rows.filter((row) => !row.is_active).length,
    [rows]
  );

  /* ================= LOAD DATA ================= */

  const loadData = async () => {
    if (!unitId) return;

    try {
      setLoading(true);

      const res = await fetch(
        `${API}/units/${unitId}/product-outflow-methods`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!res.ok) {
        setRows([]);
        return;
      }

      const json = await res.json();

      const data = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
        ? json.data
        : [];

      setRows(data);
    } catch (error) {
      console.error(
        "Load product outflow methods error:",
        error
      );

      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (unitId) {
      loadData();
    }
  }, [unitId]);

  /* ================= FORM ================= */

  const resetForm = () => {
    setCode("");
    setName("");
    setDescription("");
    setOpenForm(false);
  };

  const handleAdd = async () => {
    if (!unitId || saving) return;

    const normalizedCode = code.trim().toUpperCase();
    const normalizedName = name.trim();
    const normalizedDescription = description.trim();

    if (!normalizedCode || !normalizedName) {
      alert("Kode dan nama metode wajib diisi.");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch(
        `${API}/units/${unitId}/product-outflow-methods`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: normalizedCode,
            name: normalizedName,
            description: normalizedDescription,
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Gagal menyimpan data.");
      }

      await loadData();
      resetForm();
    } catch (error) {
      console.error(
        "Create product outflow method error:",
        error
      );

      alert("Gagal menyimpan data.");
    } finally {
      setSaving(false);
    }
  };

  /* ================= TOGGLE ================= */

  const handleToggle = async (row: Item) => {
    if (!unitId) return;

    try {
      const res = await fetch(
        `${API}/units/${unitId}/product-outflow-methods/${row.id}/toggle`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            is_active: !row.is_active,
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Gagal mengubah status.");
      }

      await loadData();
    } catch (error) {
      console.error(
        "Toggle product outflow method error:",
        error
      );

      alert("Gagal mengubah status.");
    }
  };

  /* ================= DELETE ================= */

  const handleDelete = async (id: string) => {
    if (!unitId) return;

    const confirmed = window.confirm(
      "Hapus metode keluar produk ini?"
    );

    if (!confirmed) return;

    try {
      const res = await fetch(
        `${API}/units/${unitId}/product-outflow-methods/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!res.ok) {
        throw new Error("Gagal menghapus data.");
      }

      await loadData();
    } catch (error) {
      console.error(
        "Delete product outflow method error:",
        error
      );

      alert("Gagal menghapus data.");
    }
  };

  /* ================= UI ================= */

  return (
    <div className="space-y-6 px-2 pb-24">
      {/* ============================================================
          HEADER
      ============================================================ */}

      {showHeader && (
        <PageHeader
          title="Metode Keluar Produk"
          subtitle="Kelola cara produk keluar dari sistem"
          icon={<PackageOpen size={24} />}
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
      )}

      {/* ============================================================
          SUMMARY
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
            -right-16
            -top-20
            h-48
            w-48
            rounded-full
            bg-[var(--brand-primary-soft)]
            opacity-50
            blur-3xl
          "
        />

        <div className="relative grid gap-4 md:grid-cols-3">
          {/* TOTAL */}

          <div
            className="
              flex
              items-center
              gap-4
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
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <Layers3 size={19} />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                Total Metode
              </p>

              <p className="mt-1 text-xl font-semibold text-[var(--fg)]">
                {rows.length}
              </p>
            </div>
          </div>

          {/* ACTIVE */}

          <div
            className="
              flex
              items-center
              gap-4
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
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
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

          {/* INACTIVE */}

          <div
            className="
              flex
              items-center
              gap-4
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
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                text-[var(--text-soft)]
              "
            >
              <PackageOpen size={19} />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                Nonaktif
              </p>

              <p className="mt-1 text-xl font-semibold text-[var(--fg)]">
                {inactiveCount}
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* ============================================================
          ADD ACTION
      ============================================================ */}

      {!openForm && (
        <div className="flex justify-end">
          <ActionButton
            icon={<Plus size={18} />}
            onClick={() => setOpenForm(true)}
          >
            Tambah Metode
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
            <div>
              <h2 className="text-base font-semibold text-[var(--fg)]">
                Tambah Metode Keluar
              </h2>

              <p className="mt-1 text-sm text-[var(--text-soft)]">
                Tambahkan metode baru yang dapat digunakan
                untuk mencatat produk keluar.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-12">
              <div className="md:col-span-2">
                <TextInput
                  label="Kode"
                  placeholder="JUAL"
                  value={code}
                  onChange={(value) =>
                    setCode(
                      String(value).toUpperCase()
                    )
                  }
                />
              </div>

              <div className="md:col-span-3">
                <TextInput
                  label="Nama"
                  placeholder="Dijual"
                  value={name}
                  onChange={(value) =>
                    setName(String(value))
                  }
                />
              </div>

              <div className="md:col-span-7">
                <TextInput
                  label="Deskripsi"
                  placeholder="Produk keluar melalui penjualan"
                  value={description}
                  onChange={(value) =>
                    setDescription(String(value))
                  }
                />
              </div>
            </div>

            <div
              className="
                flex
                flex-wrap
                justify-end
                gap-2
                border-t
                border-[var(--border-soft)]
                pt-5
              "
            >
              <ActionButton
                variant="outline"
                onClick={resetForm}
                disabled={saving}
              >
                Batal
              </ActionButton>

              <ActionButton
                onClick={handleAdd}
                disabled={
                  saving ||
                  !code.trim() ||
                  !name.trim()
                }
              >
                {saving ? "Menyimpan..." : "Simpan Metode"}
              </ActionButton>
            </div>
          </div>
        </GlassCard>
      )}

      {/* ============================================================
          LIST
      ============================================================ */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
        "
      >
        {/* LIST HEADER */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            border-b
            border-[var(--border-soft)]
            p-5
            md:p-6
          "
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setOpenList((value) => !value)}
              className="
                flex
                h-8
                w-8
                shrink-0
                items-center
                justify-center
                rounded-lg
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                text-[var(--text-soft)]
                transition-colors
                hover:text-[var(--fg)]
              "
              aria-label={
                openList
                  ? "Tutup daftar"
                  : "Buka daftar"
              }
            >
              {openList ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              )}
            </button>

            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[var(--fg)]">
                Daftar Metode Keluar
              </h2>

              <p className="mt-0.5 hidden text-xs text-[var(--text-soft)] sm:block">
                Metode yang tersedia untuk pencatatan produk keluar.
              </p>
            </div>
          </div>

          <StatusPill
            label={`${rows.length} Data`}
            color="blue"
          />
        </div>

        {/* LIST CONTENT */}

        {openList && (
          <div className="p-4 md:p-5">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="
                      animate-pulse
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      p-5
                    "
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-8 w-8 rounded-lg bg-[var(--surface)]" />

                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-32 rounded bg-[var(--surface)]" />
                        <div className="h-3 w-48 rounded bg-[var(--surface)]" />
                      </div>

                      <div className="h-6 w-16 rounded-full bg-[var(--surface)]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : rows.length === 0 ? (
              <div
                className="
                  flex
                  flex-col
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-dashed
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-6
                  py-12
                  text-center
                "
              >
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
                    bg-[var(--surface)]
                    text-[var(--text-soft)]
                  "
                >
                  <PackageOpen size={22} />
                </div>

                <h3 className="mt-4 text-sm font-semibold text-[var(--fg)]">
                  Belum ada metode keluar
                </h3>

                <p className="mt-1 max-w-sm text-xs leading-5 text-[var(--text-soft)]">
                  Tambahkan metode seperti penjualan,
                  retur, pemakaian, atau kebutuhan operasional
                  lainnya.
                </p>

                {!openForm && (
                  <ActionButton
                    className="mt-5"
                    icon={<Plus size={17} />}
                    onClick={() => setOpenForm(true)}
                  >
                    Tambah Metode
                  </ActionButton>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {rows.map((row, index) => (
                  <div
                    key={row.id}
                    className="
                      group
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      px-4
                      py-4
                      transition-all
                      hover:border-[var(--brand-primary-soft)]
                      hover:bg-[var(--surface)]
                    "
                  >
                    <div className="flex items-center justify-between gap-4">
                      {/* LEFT */}

                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="
                            hidden
                            w-6
                            shrink-0
                            text-center
                            text-xs
                            font-medium
                            text-[var(--text-soft)]
                            sm:block
                          "
                        >
                          {index + 1}
                        </span>

                        <RowActionMenu
                          actions={[
                            {
                              label: row.is_active
                                ? "Nonaktifkan"
                                : "Aktifkan",
                              icon: <Power size={16} />,
                              onClick: () =>
                                handleToggle(row),
                            },
                            {
                              label: "Hapus",
                              danger: true,
                              icon: <Trash2 size={16} />,
                              onClick: () =>
                                handleDelete(row.id),
                            },
                          ]}
                        />

                        <div className="min-w-0">
                          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="truncate text-sm font-semibold text-[var(--fg)]">
                              {row.name}
                            </span>

                            <span
                              className="
                                rounded-md
                                border
                                border-[var(--border-soft)]
                                bg-[var(--surface)]
                                px-2
                                py-0.5
                                text-[10px]
                                font-semibold
                                tracking-wide
                                text-[var(--text-soft)]
                              "
                            >
                              {row.code}
                            </span>
                          </div>

                          {row.description && (
                            <p
                              className="
                                mt-1
                                max-w-[520px]
                                truncate
                                text-xs
                                text-[var(--text-soft)]
                              "
                            >
                              {row.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* STATUS */}

                      <div className="shrink-0">
                        <StatusPill
                          active={row.is_active}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </GlassCard>
    </div>
  );
}