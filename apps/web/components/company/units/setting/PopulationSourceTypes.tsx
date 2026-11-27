//====================================================================
// apps\web\components\company\units\setting\PopulationSourceTypes.tsx
//====================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Plus,
  Power,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

type Item = {
  id: string;
  code: string;
  name: string;
  description?: string;
  is_active: boolean;
  is_system?: boolean;
};

interface Props {
  unitId: string;
  showHeader?: boolean;
}

export default function PopulationSourceTypes({
  unitId,
  showHeader = true,
}: Props) {
  const router = useRouter();

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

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

  const systemCount = useMemo(
    () => rows.filter((row) => row.is_system).length,
    [rows]
  );

  /* ================= LOAD DATA ================= */

  const loadData = async () => {
    if (!unitId) return;

    try {
      setLoading(true);

      const res = await fetch(
        `${API}/units/${unitId}/population-source-types`,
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

      setRows(Array.isArray(json?.data) ? json.data : []);
    } catch (error) {
      console.error(
        "Load population source types error:",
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
    const normalizedCode = code.trim().toUpperCase();
    const normalizedName = name.trim();

    if (!normalizedCode || !normalizedName) {
      alert("Kode dan nama sumber wajib diisi.");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch(
        `${API}/units/${unitId}/population-source-types`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: normalizedCode,
            name: normalizedName,
            description: description.trim(),
          }),
        }
      );

      if (!res.ok) {
        alert("Gagal menyimpan data.");
        return;
      }

      await loadData();
      resetForm();
    } catch (error) {
      console.error(
        "Create population source type error:",
        error
      );

      alert("Terjadi kesalahan saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  };

  /* ================= TOGGLE ================= */

  const handleToggle = async (row: Item) => {
    try {
      const res = await fetch(
        `${API}/units/${unitId}/population-source-types/${row.id}/toggle`,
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
        alert("Gagal mengubah status data.");
        return;
      }

      await loadData();
    } catch (error) {
      console.error(
        "Toggle population source type error:",
        error
      );

      alert("Gagal mengubah status data.");
    }
  };

  /* ================= DELETE ================= */

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus sumber populasi ini?")) {
      return;
    }

    try {
      const res = await fetch(
        `${API}/units/${unitId}/population-source-types/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!res.ok) {
        alert("Gagal menghapus data.");
        return;
      }

      await loadData();
    } catch (error) {
      console.error(
        "Delete population source type error:",
        error
      );

      alert("Gagal menghapus data.");
    }
  };

  /* ================= UI ================= */

  return (
    <div className="space-y-6 pb-28">
      {/* ============================================================
          HEADER
      ============================================================ */}

      {showHeader && (
        <PageHeader
          title="Sumber Populasi"
          subtitle="Kelola master sumber ternak masuk"
          icon={<Boxes size={24} />}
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

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div
              className="
                flex
                h-11
                w-11
                shrink-0
                items-center
                justify-center
                rounded-2xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <Boxes size={21} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-[var(--fg)]">
                Master Sumber Populasi
              </h2>

              <p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">
                Kelola sumber asal ternak yang digunakan
                dalam pencatatan populasi unit.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className="
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-1.5
                text-xs
                font-medium
                text-[var(--text-soft)]
              "
            >
              <Boxes size={13} />
              {rows.length} Data
            </span>

            <span
              className="
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                px-3
                py-1.5
                text-xs
                font-medium
                text-[var(--brand-primary)]
              "
            >
              <CheckCircle2 size={13} />
              {activeCount} Aktif
            </span>

            {systemCount > 0 && (
              <span
                className="
                  inline-flex
                  items-center
                  rounded-full
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-3
                  py-1.5
                  text-xs
                  font-medium
                  text-[var(--text-soft)]
                "
              >
                {systemCount} Sistem
              </span>
            )}
          </div>
        </div>
      </GlassCard>

      {/* ============================================================
          ADD BUTTON
      ============================================================ */}

      {!openForm && (
        <div className="flex justify-end">
          <ActionButton
            icon={<Plus size={17} />}
            onClick={() => setOpenForm(true)}
          >
            Tambah Sumber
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
              <div className="flex items-center gap-2">
                <div
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-[var(--brand-primary-soft)]
                    bg-[var(--brand-primary-soft)]
                    text-[var(--brand-primary)]
                  "
                >
                  <Plus size={17} />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-[var(--fg)]">
                    Tambah Sumber Populasi
                  </h2>

                  <p className="mt-0.5 text-xs text-[var(--text-soft)]">
                    Tambahkan sumber baru ke master unit.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              <TextInput
                label="Kode"
                placeholder="PEMBELIAN"
                value={code}
                onChange={(value) =>
                  setCode(String(value).toUpperCase())
                }
              />

              <TextInput
                label="Nama"
                placeholder="Pembelian"
                value={name}
                onChange={(value) =>
                  setName(String(value))
                }
              />

              <TextAreaInput
                label="Deskripsi"
                placeholder="Sumber populasi berasal dari pembelian"
                value={description}
                onChange={(value) =>
                  setDescription(String(value))
                }
              />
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
                disabled={saving}
              >
                {saving ? "Menyimpan..." : "Simpan Sumber"}
              </ActionButton>
            </div>
          </div>
        </GlassCard>
      )}

      {/* ============================================================
          DATA LIST
      ============================================================ */}

      <GlassCard className="overflow-hidden rounded-3xl">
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
              aria-label={
                openList
                  ? "Tutup daftar sumber populasi"
                  : "Buka daftar sumber populasi"
              }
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
            >
              {openList ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              )}
            </button>

            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-[var(--fg)]">
                Daftar Sumber Populasi
              </h2>

              <p className="mt-0.5 hidden text-xs text-[var(--text-soft)] sm:block">
                Master sumber ternak masuk pada unit ini.
              </p>
            </div>
          </div>

          <span
            className="
              shrink-0
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-3
              py-1.5
              text-xs
              font-medium
              text-[var(--text-soft)]
            "
          >
            {rows.length} Data
          </span>
        </div>

        {/* LIST CONTENT */}

        {openList && (
          <div className="p-4 md:p-5">
            {/* LOADING */}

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
                      p-4
                    "
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-[var(--surface)]" />

                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-36 rounded bg-[var(--surface)]" />
                        <div className="h-3 w-64 rounded bg-[var(--surface)]" />
                      </div>

                      <div className="h-6 w-16 rounded-full bg-[var(--surface)]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : rows.length === 0 ? (
              /* EMPTY */

              <div
                className="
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
                    mx-auto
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
                  <Boxes size={21} />
                </div>

                <h3 className="mt-4 text-sm font-semibold text-[var(--fg)]">
                  Belum ada sumber populasi
                </h3>

                <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-[var(--text-soft)]">
                  Tambahkan sumber populasi pertama untuk
                  digunakan dalam pencatatan ternak masuk.
                </p>

                {!openForm && (
                  <div className="mt-5">
                    <ActionButton
                      icon={<Plus size={16} />}
                      onClick={() => setOpenForm(true)}
                    >
                      Tambah Sumber
                    </ActionButton>
                  </div>
                )}
              </div>
            ) : (
              /* DATA */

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
                      p-4
                      transition-all
                      hover:border-[var(--brand-primary-soft)]
                      hover:bg-[var(--surface)]
                    "
                  >
                    <div className="flex items-start gap-3">
                      {/* INDEX */}

                      <div
                        className="
                          mt-0.5
                          flex
                          h-8
                          w-8
                          shrink-0
                          items-center
                          justify-center
                          rounded-lg
                          border
                          border-[var(--border-soft)]
                          bg-[var(--surface)]
                          text-xs
                          font-medium
                          text-[var(--text-soft)]
                        "
                      >
                        {index + 1}
                      </div>

                      {/* CONTENT */}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                          <span className="text-sm font-semibold text-[var(--fg)]">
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
                              font-mono
                              text-[10px]
                              font-medium
                              tracking-wide
                              text-[var(--text-soft)]
                            "
                          >
                            {row.code}
                          </span>

                          {row.is_system && (
                            <span
                              className="
                                rounded-full
                                border
                                border-[var(--brand-primary-soft)]
                                bg-[var(--brand-primary-soft)]
                                px-2
                                py-0.5
                                text-[10px]
                                font-medium
                                text-[var(--brand-primary)]
                              "
                            >
                              Sistem
                            </span>
                          )}
                        </div>

                        {row.description && (
                          <p className="mt-1.5 max-w-2xl truncate text-xs leading-5 text-[var(--text-soft)]">
                            {row.description}
                          </p>
                        )}
                      </div>

                      {/* ACTIONS */}

                      <div className="flex shrink-0 items-center gap-2">
                        <StatusPill active={row.is_active} />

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
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* ============================================================
          FOOTER INFO
      ============================================================ */}

      {!loading && rows.length > 0 && (
        <div
          className="
            flex
            items-center
            justify-center
            gap-2
            text-center
            text-xs
            text-[var(--text-soft)]
          "
        >
          <CheckCircle2
            size={14}
            className="text-[var(--brand-primary)]"
          />

          <span>
            {activeCount} sumber aktif dari {rows.length} sumber
            terdaftar
          </span>
        </div>
      )}
    </div>
  );
}