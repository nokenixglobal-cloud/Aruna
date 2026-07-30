//=========================================================================
// apps\web\app\dashboard\(company)\assets\pengaturan\kategori-aset\page.tsx
//=========================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Boxes,
  Power,
  Trash2,
  Pencil,
  Plus,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */

type KategoriAsset = {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
};

type ActionTarget = {
  id: string;
  entity: "kategori" | "jenis";
  action: "toggle" | "delete";
  nextStatus?: boolean;
};

export default function KategoriAssetPage() {
  const router = useRouter();
  const [listKategori, setListKategori] = useState<KategoriAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [openFormKategori, setOpenFormKategori] = useState(false);
  const [namaKategori, setNamaKategori] = useState("");
  const [ketKategori, setKetKategori] = useState("");
  const [editKategoriId, setEditKategoriId] = useState<string | null>(null);
  /* ================= MODAL ================= */
  const [openModal, setOpenModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [targetAction, setTargetAction] = useState<ActionTarget | null>(null);
  /* ================= FETCH ================= */
  const fetchKategori = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/assets/asset-categories`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );
      if (!res.ok) return;
      const json = await res.json();
      const rows = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
        ? json.data
        : [];
      setListKategori(
        rows.map((k: any) => ({
          ...k,
          is_active: Boolean(k.is_active),
        }))
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchKategori();
  }, []);
  /* ================= SIMPAN KATEGORI ================= */

  const handleSimpanKategori = async () => {
    if (!namaKategori.trim()) return;
    if (!editKategoriId) {
      await fetch(`/api/assets/asset-categories`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: namaKategori,
          description: ketKategori,
        }),
      });
    }
    else {
      await fetch(`/api/assets/asset-categories/${editKategoriId}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Tenant ${passwordInput.trim()}`,
        },
        body: JSON.stringify({
          name: namaKategori,
          description: ketKategori,
        }),
      });
    }
    setEditKategoriId(null);
    setNamaKategori("");
    setKetKategori("");
    setOpenFormKategori(false);
    fetchKategori();
  };
  /* ================= ACTION ================= */
  const handleConfirmAction = async () => {
    if (!targetAction) return;
    const { id, entity, action, nextStatus } = targetAction;
    const baseUrl =
      entity === "kategori"
        ? `/api/assets/asset-categories/${id}`
        : `/api/assets/asset-types/${id}`;
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Tenant ${passwordInput.trim()}`,
    };
    if (action === "delete") {
      await fetch(baseUrl, {
        method: "DELETE",
        credentials: "include",
        headers,
      });
    }
    else {
      await fetch(baseUrl, {
        method: "PATCH",
        credentials: "include",
        headers,
        body: JSON.stringify({
          is_active: Boolean(nextStatus),
        }),
      });
    }
    setPasswordInput("");
    setTargetAction(null);
    setOpenModal(false);
    fetchKategori();
  };

  /* ================= UI ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Kategori Asset"
        subtitle="Pengaturan kategori aset perusahaan"
        icon={<Boxes size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {!openFormKategori && (
        <ActionButton
          variant="secondary"
          className="min-w-[220px]"
          onClick={() => {
            setEditKategoriId(null);
            setNamaKategori("");
            setKetKategori("");
            setOpenFormKategori(true);
          }}
        >
          + Kategori Asset
        </ActionButton>
      )}
      {openFormKategori && (
        <div className="rounded-xl border p-6 space-y-6 bg-white dark:bg-black/20">
          <div className="grid md:grid-cols-2 gap-4">
            <TextInput
              label="Nama Kategori"
              placeholder="Contoh: Kendaraan, Peralatan IT, Mesin Produksi"
              value={namaKategori}
              onChange={(v) => setNamaKategori(String(v))}
            />
            <TextAreaInput
              label="Keterangan (opsional)"
              placeholder="Contoh: Digunakan untuk mencatat aset kendaraan operasional perusahaan"
              value={ketKategori}
              onChange={(v) => setKetKategori(String(v))}
            />
          </div>
          <div className="flex gap-2 pt-4">
            <ActionButton
              variant="secondary"
              className="w-40 justify-center"
              onClick={() => setOpenFormKategori(false)}
            >
              Tutup
            </ActionButton>
            <ActionButton
              variant="secondary"
              className="w-40 justify-center"
              onClick={handleSimpanKategori}
            >
              {editKategoriId ? "Update Kategori" : "Simpan Kategori"}
            </ActionButton>
          </div>
        </div>
      )}
      {/* ================= LIST ================= */}
      <div className="rounded-xl border bg-white dark:bg-black/20 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 dark:bg-white/5">
            <tr className="text-left">
              <th className="px-4 py-3 w-16">No</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Keterangan</th>
              <th className="px-4 py-3 w-32">Status</th>
            </tr>
          </thead>
          <tbody>
            {listKategori.map((kategori, index) => (
              <tr
                key={kategori.id}
                className="border-t hover:bg-gray-50 dark:hover:bg-white/5"
              >
                <td className="px-4 py-3">
                  {String(index + 1).padStart(2, "0")}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <RowActionMenu
                      actions={[
                        {
                          label: "Edit",
                          icon: <Pencil size={16} />,
                          onClick: () => {
                            setEditKategoriId(kategori.id);
                            setNamaKategori(kategori.name);
                            setKetKategori(kategori.description || "");
                            setOpenFormKategori(true);
                          },
                        },
                        {
                          label: kategori.is_active
                            ? "Nonaktifkan"
                            : "Aktifkan",
                          icon: <Power size={16} />,
                          onClick: () => {
                            setTargetAction({
                              id: kategori.id,
                              entity: "kategori",
                              action: "toggle",
                              nextStatus: !kategori.is_active,
                            });
                            setOpenModal(true);
                          },
                        },
                        {
                          label: "Hapus",
                          icon: <Trash2 size={16} />,
                          danger: true,
                          onClick: () => {
                            setTargetAction({
                              id: kategori.id,
                              entity: "kategori",
                              action: "delete",
                            });
                            setOpenModal(true);
                          },
                        },
                      ]}
                    />
                    <span
                      className={`font-semibold ${
                        kategori.is_active
                          ? "text-emerald-600"
                          : "text-gray-400 line-through"
                      }`}
                    >
                      {kategori.name}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 opacity-70">
                  {kategori.description || "-"}
                </td>
                <td className="px-4 py-3">
                  <StatusPill active={kategori.is_active} />
                </td>
              </tr>
            ))}
            {!loading && listKategori.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-10 opacity-50">
                  Belum ada kategori asset
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= MODAL ================= */}

      <BaseModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Konfirmasi Aksi"
      >
        <div className="space-y-4">
          <p className="text-sm">
            Masukkan password <strong>owner</strong>
            untuk melanjutkan aksi ini.
          </p>
          <TextInput
            type="password"
            label="Password Owner"
            placeholder="********"
            value={passwordInput}
            onChange={(v) => setPasswordInput(String(v))}
          />
          <div className="flex justify-end gap-2 pt-2">
            <ActionButton
              variant="secondary"
              onClick={() => setOpenModal(false)}
            >
              Batal
            </ActionButton>
            <ActionButton
              variant="destructive"
              onClick={handleConfirmAction}
            >
              Konfirmasi
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}