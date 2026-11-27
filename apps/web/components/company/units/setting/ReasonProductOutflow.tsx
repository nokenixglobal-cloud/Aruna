//===================================================================
// apps\web\components\company\units\setting\ReasonProductOutflow.tsx
//===================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Power,
  Trash2,
  Plus,
  PackageX,
  CheckCircle2,
  ListChecks,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import TextInput from "@/components/ui/forms/TextInput";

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

export default function ReasonProductOutflow({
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
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  /* ================= LOAD DATA ================= */

  const loadData = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        `${API}/units/${unitId}/product-outflow-reasons`,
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
      console.error("Load product outflow reasons error:", error);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!unitId) return;

    loadData();
  }, [unitId]);

  /* ================= DERIVED ================= */

  const activeCount = useMemo(
    () => rows.filter((row) => row.is_active).length,
    [rows]
  );

  const inactiveCount = useMemo(
    () => rows.filter((row) => !row.is_active).length,
    [rows]
  );

  const systemCount = useMemo(
    () => rows.filter((row) => row.is_system).length,
    [rows]
  );

  /* ================= FORM ================= */

  const resetForm = () => {
    setCode("");
    setName("");
    setDescription("");
    setOpenForm(false);
  };

  const handleOpenForm = () => {
    setCode("");
    setName("");
    setDescription("");
    setOpenForm(true);
  };

  const handleAdd = async () => {
    if (!code.trim() || !name.trim() || saving) return;

    try {
      setSaving(true);

      const res = await fetch(
        `${API}/units/${unitId}/product-outflow-reasons`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: code.trim().toUpperCase(),
            name: name.trim(),
            description: description.trim(),
          }),
        }
      );

      if (!res.ok) {
        alert("Gagal menyimpan alasan produk afkir.");
        return;
      }

      await loadData();
      resetForm();
    } catch (error) {
      console.error("Add product outflow reason error:", error);
      alert("Terjadi kesalahan saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  };

  /* ================= TOGGLE ================= */

  const handleToggle = async (row: Item) => {
    if (processingId) return;

    try {
      setProcessingId(row.id);

      const res = await fetch(
        `${API}/units/${unitId}/product-outflow-reasons/${row.id}/toggle`,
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
      console.error("Toggle product outflow reason error:", error);
      alert("Terjadi kesalahan saat mengubah status.");
    } finally {
      setProcessingId(null);
    }
  };

  /* ================= DELETE ================= */

  const handleDelete = async (id: string) => {
    if (processingId) return;

    const confirmed = window.confirm(
      "Hapus alasan produk afkir ini?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(id);

      const res = await fetch(
        `${API}/units/${unitId}/product-outflow-reasons/${id}`,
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
      console.error("Delete product outflow reason error:", error);
      alert("Terjadi kesalahan saat menghapus data.");
    } finally {
      setProcessingId(null);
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
          title="Alasan Produk Afkir"
          subtitle="Kelola master alasan keluarnya produk afkir"
          icon={<PackageX size={24} />}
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

        <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* TOTAL */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                  Total Alasan
                </p>

                <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--fg)]">
                  {rows.length}
                </p>
              </div>

              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  text-[var(--text-soft)]
                "
              >
                <ListChecks size={19} />
              </div>
            </div>
          </div>

          {/* ACTIVE */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--brand-primary-soft)]
              bg-[var(--brand-primary-soft)]
              p-4
            "
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--brand-primary)]">
                  Aktif
                </p>

                <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--fg)]">
                  {activeCount}
                </p>
              </div>

              <CheckCircle2
                size={20}
                className="text-[var(--brand-primary)]"
              />
            </div>
          </div>

          {/* INACTIVE */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                  Nonaktif
                </p>

                <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--fg)]">
                  {inactiveCount}
                </p>
              </div>

              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  text-[var(--text-soft)]
                "
              >
                <Power size={18} />
              </div>
            </div>
          </div>

          {/* SYSTEM */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                  Sistem
                </p>

                <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--fg)]">
                  {systemCount}
                </p>
              </div>

              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  text-[var(--text-soft)]
                "
              >
                <PackageX size={18} />
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* ============================================================
          ADD BUTTON
      ============================================================ */}

      {!openForm && (
        <div className="flex justify-end">
          <ActionButton
            icon={<Plus size={18} />}
            onClick={handleOpenForm}
          >
            Tambah Alasan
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
                Tambah Alasan Produk Afkir
              </h2>

              <p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">
                Tambahkan alasan baru yang dapat dipilih ketika
                produk dikeluarkan atau dinyatakan afkir.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-12">
              {/* CODE */}

              <div className="md:col-span-3 lg:col-span-2">
                <TextInput
                  label="Kode"
                  placeholder="RUSAK"
                  value={code}
                  onChange={(value) =>
                    setCode(String(value).toUpperCase())
                  }
                />
              </div>

              {/* NAME */}

              <div className="md:col-span-4 lg:col-span-3">
                <TextInput
                  label="Nama"
                  placeholder="Produk Rusak"
                  value={name}
                  onChange={(value) => setName(String(value))}
                />
              </div>

              {/* DESCRIPTION */}

              <div className="md:col-span-5 lg:col-span-7">
                <TextInput
                  label="Deskripsi"
                  placeholder="Produk afkir karena rusak / cacat"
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
                items-center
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
                {saving ? "Menyimpan..." : "Simpan Alasan"}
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
            flex-col
            gap-4
            border-b
            border-[var(--border-soft)]
            p-5
            md:flex-row
            md:items-center
            md:justify-between
            md:px-6
          "
        >
          <button
            type="button"
            onClick={() => setOpenList((value) => !value)}
            className="
              flex
              min-w-0
              items-center
              gap-3
              text-left
              transition-opacity
              hover:opacity-80
            "
          >
            <span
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
              "
            >
              {openList ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              )}
            </span>

            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[var(--fg)]">
                Daftar Alasan Produk Afkir
              </span>

              <span className="mt-0.5 block text-xs text-[var(--text-soft)]">
                Master alasan yang tersedia untuk unit ini
              </span>
            </span>
          </button>

          <StatusPill
            label={`${rows.length} Data`}
            color="blue"
          />
        </div>

        {/* LIST CONTENT */}

        {openList && (
          <div className="p-4 md:p-5">
            {/* LOADING */}

            {loading && (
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
                    <div className="flex items-center gap-4">
                      <div className="h-9 w-9 rounded-xl bg-[var(--surface)]" />

                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-40 rounded bg-[var(--surface)]" />
                        <div className="h-3 w-64 rounded bg-[var(--surface)]" />
                      </div>

                      <div className="h-6 w-16 rounded-full bg-[var(--surface)]" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* EMPTY */}

            {!loading && rows.length === 0 && (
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
                  <PackageX size={22} />
                </div>

                <h3 className="mt-4 text-sm font-semibold text-[var(--fg)]">
                  Belum ada alasan produk afkir
                </h3>

                <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[var(--text-soft)]">
                  Tambahkan alasan pertama agar proses
                  pengeluaran produk afkir dapat dicatat
                  dengan lebih terstruktur.
                </p>

                {!openForm && (
                  <div className="mt-5">
                    <ActionButton
                      icon={<Plus size={16} />}
                      onClick={handleOpenForm}
                    >
                      Tambah Alasan
                    </ActionButton>
                  </div>
                )}
              </div>
            )}

            {/* ROWS */}

            {!loading && rows.length > 0 && (
              <div className="space-y-3">
                {rows.map((row, index) => {
                  const processing =
                    processingId === row.id;

                  return (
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
                        {/* NUMBER */}

                        <div
                          className="
                            flex
                            h-9
                            w-9
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            border
                            border-[var(--border-soft)]
                            bg-[var(--surface)]
                            text-xs
                            font-semibold
                            text-[var(--text-soft)]
                          "
                        >
                          {index + 1}
                        </div>

                        {/* CONTENT */}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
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
                            <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[var(--text-soft)]">
                              {row.description}
                            </p>
                          )}
                        </div>

                        {/* ACTIONS */}

                        <div className="flex shrink-0 items-center gap-2">
                          <StatusPill
                            active={row.is_active}
                          />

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

                      {processing && (
                        <div className="mt-3 border-t border-[var(--border-soft)] pt-2 text-right text-[10px] text-[var(--text-soft)]">
                          Memproses perubahan...
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* ============================================================
          MOBILE / BOTTOM ACTION
      ============================================================ */}

      {!openForm && rows.length > 0 && (
        <div
          className="
            sticky
            bottom-4
            z-20
            flex
            justify-center
            px-2
          "
        >
          <div
            className="
              flex
              w-full
              max-w-xl
              items-center
              justify-between
              gap-4
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              p-3
              shadow-[0_16px_45px_rgba(15,23,42,0.12)]
              backdrop-blur-xl
            "
          >
            <div className="hidden min-w-0 sm:block">
              <p className="text-sm font-medium text-[var(--fg)]">
                Master alasan afkir
              </p>

              <p className="text-xs text-[var(--text-soft)]">
                {activeCount} alasan aktif tersedia.
              </p>
            </div>

            <ActionButton
              icon={<Plus size={17} />}
              onClick={handleOpenForm}
              className="min-w-[180px]"
            >
              Tambah Alasan
            </ActionButton>
          </div>
        </div>
      )}
    </div>
  );
}