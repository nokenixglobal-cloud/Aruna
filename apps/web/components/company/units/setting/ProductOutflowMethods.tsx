//=============================================================================
// D:\aruna\apps\web\components\company\units\setting\ProductOutflowMethods.tsx
//=============================================================================

"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Power,
  Trash2,
  Plus,
  PackageOpen,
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
};

interface Props {
  unitId: string;
  showHeader?: boolean;
}

export default function ProductOutflowMethods({
  unitId,
  showHeader = true,
}: Props) {
  const router = useRouter();

  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  const [rows, setRows] = useState<Item[]>([]);
  const [openList, setOpenList] =
    useState(true);
  const [openForm, setOpenForm] =
    useState(false);
  const [saving, setSaving] =
    useState(false);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] =
    useState("");

  const loadData = async () => {
    try {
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

      setRows(
        Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
          ? json.data
          : []
      );
    } catch {
      setRows([]);
    }
  };

  useEffect(() => {
    if (unitId) loadData();
  }, [unitId]);

  const resetForm = () => {
    setCode("");
    setName("");
    setDescription("");
    setOpenForm(false);
  };

  const handleAdd = async () => {
    if (!code.trim() || !name.trim()) return;

    try {
      setSaving(true);

      const res = await fetch(
        `${API}/units/${unitId}/product-outflow-methods`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            code: code
              .trim()
              .toUpperCase(),
            name: name.trim(),
            description:
              description.trim(),
          }),
        }
      );

      if (!res.ok) {
        alert(
          "Gagal menyimpan data"
        );
        return;
      }

      await loadData();
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (
    row: Item
  ) => {
    await fetch(
      `${API}/units/${unitId}/product-outflow-methods/${row.id}/toggle`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          is_active:
            !row.is_active,
        }),
      }
    );

    loadData();
  };

  const handleDelete = async (
    id: string
  ) => {
    if (
      !confirm("Hapus data ini?")
    )
      return;

    await fetch(
      `${API}/units/${unitId}/product-outflow-methods/${id}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    loadData();
  };

  return (
    <div className="px-2 pb-24 space-y-6">
      {showHeader && (
        <PageHeader
          title="Metode Keluar Produk"
          subtitle="Kelola cara produk keluar dari sistem"
          icon={
            <PackageOpen
              size={24}
            />
          }
          gradient
          className="mt-3"
          actions={
            <ActionButton
              variant="secondary"
              icon={
                ArrowLeft
              }
              onClick={() =>
                router.back()
              }
            >
              Kembali
            </ActionButton>
          }
        />
      )}

      {!openForm && (
        <ActionButton
          icon={Plus}
          onClick={() =>
            setOpenForm(true)
          }
        >
          Tambah Metode
        </ActionButton>
      )}

      {openForm && (
        <GlassCard className="p-6 space-y-4">
          <div className="grid md:grid-cols-12 gap-3">
            <div className="md:col-span-2">
              <TextInput
                label="Kode"
                placeholder="JUAL"
                value={code}
                onChange={(v) =>
                  setCode(
                    String(
                      v
                    ).toUpperCase()
                  )
                }
              />
            </div>

            <div className="md:col-span-3">
              <TextInput
                label="Nama"
                placeholder="Dijual"
                value={name}
                onChange={(v) =>
                  setName(
                    String(v)
                  )
                }
              />
            </div>

            <div className="md:col-span-7">
              <TextInput
                label="Deskripsi"
                placeholder="Produk keluar melalui penjualan"
                value={
                  description
                }
                onChange={(v) =>
                  setDescription(
                    String(v)
                  )
                }
              />
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <ActionButton
              variant="outline"
              onClick={
                resetForm
              }
            >
              Batal
            </ActionButton>

            <ActionButton
              onClick={
                handleAdd
              }
            >
              {saving
                ? "Menyimpan..."
                : "Simpan"}
            </ActionButton>
          </div>
        </GlassCard>
      )}

      <GlassCard>
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() =>
                setOpenList(
                  !openList
                )
              }
            >
              {openList ? (
                <ChevronDown
                  size={16}
                />
              ) : (
                <ChevronRight
                  size={16}
                />
              )}
            </button>

            <span className="font-semibold">
              Daftar Metode Keluar
            </span>
          </div>

          <StatusPill
            label={`${rows.length} Data`}
            color="blue"
          />
        </div>

        {openList && (
          <div className="px-6 pb-4 space-y-2">
            {rows.map(
              (
                row,
                i
              ) => (
                <GlassCard
                  key={row.id}
                  className="px-4 py-3 text-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-wrap min-w-0">
                      <span className="opacity-50">
                        {i + 1}.
                      </span>

                      <RowActionMenu
                        actions={[
                          {
                            label:
                              row.is_active
                                ? "Nonaktifkan"
                                : "Aktifkan",
                            icon: (
                              <Power
                                size={
                                  16
                                }
                              />
                            ),
                            onClick:
                              () =>
                                handleToggle(
                                  row
                                ),
                          },
                          {
                            label:
                              "Hapus",
                            danger: true,
                            icon: (
                              <Trash2
                                size={
                                  16
                                }
                              />
                            ),
                            onClick:
                              () =>
                                handleDelete(
                                  row.id
                                ),
                          },
                        ]}
                      />

                      <span className="font-semibold">
                        {
                          row.name
                        }
                      </span>

                      <span className="opacity-30">
                        |
                      </span>

                      <span className="opacity-50">
                        {
                          row.code
                        }
                      </span>

                      {row.description && (
                        <>
                          <span className="opacity-30">
                            |
                          </span>

                          <span className="opacity-60 truncate max-w-[320px]">
                            {
                              row.description
                            }
                          </span>
                        </>
                      )}
                    </div>

                    <StatusPill
                      active={
                        row.is_active
                      }
                    />
                  </div>
                </GlassCard>
              )
            )}

            {rows.length ===
              0 && (
              <div className="py-8 text-center text-sm text-gray-400">
                Belum ada data
              </div>
            )}
          </div>
        )}
      </GlassCard>
    </div>
  );
}