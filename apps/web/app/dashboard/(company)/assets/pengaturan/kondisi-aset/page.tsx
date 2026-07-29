//=================================================================================================
// D:\aruna\apps\web\app\dashboard\assets\pengaturan\kondisi-aset\page.tsx
//=================================================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Wrench,
  Power,
  Trash2,
  Pencil,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */

type KondisiAsset = {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
};

type ActionTarget = {
  id: string;
  action: "toggle" | "delete";
  nextStatus?: boolean;
};

export default function KondisiAssetPage() {
  const router = useRouter();
  const [listKondisi, setListKondisi] = useState<KondisiAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [openForm, setOpenForm] = useState(false);
  const [namaKondisi, setNamaKondisi] = useState("");
  const [ketKondisi, setKetKondisi] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  /* ================= MODAL ================= */
  const [openModal, setOpenModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [targetAction, setTargetAction] = useState<ActionTarget | null>(null);
  /* ================= FETCH ================= */
  const fetchKondisi = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/assets/asset-conditions`,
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
      setListKondisi(
        rows.map((r: any) => ({
          ...r,
          is_active: Boolean(r.is_active),
        }))
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchKondisi();
  }, []);

  /* ================= SIMPAN ================= */
  const handleSimpan = async () => {
    if (!namaKondisi.trim()) return;
    if (!editId) {
      await fetch(`/api/assets/asset-conditions`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: namaKondisi,
          description: ketKondisi,
        }),
      });
    }
    else {
      await fetch(`/api/assets/asset-conditions/${editId}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Tenant ${passwordInput.trim()}`,
        },
        body: JSON.stringify({
          name: namaKondisi,
          description: ketKondisi,
        }),
      });

    }

    setEditId(null);
    setNamaKondisi("");
    setKetKondisi("");
    setOpenForm(false);
    fetchKondisi();
  };

  /* ================= ACTION ================= */
  const handleConfirmAction = async () => {
    if (!targetAction) return;
    const { id, action, nextStatus } = targetAction;
    const baseUrl = `/api/assets/asset-conditions/${id}`;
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
    fetchKondisi();
  };

  /* ================= UI ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Kondisi Asset"
        subtitle="Daftar kondisi fisik aset perusahaan"
        icon={<Wrench size={24} />}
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

      {!openForm && (
        <ActionButton
          variant="secondary"
          className="min-w-[220px]"
          onClick={() => {
            setEditId(null);
            setNamaKondisi("");
            setKetKondisi("");
            setOpenForm(true);
          }}
        >
          + Kondisi Asset
        </ActionButton>
      )}
      {openForm && (
        <div className="rounded-xl border p-6 space-y-6 bg-white dark:bg-black/20">
          <div className="grid md:grid-cols-2 gap-4">
            <TextInput
              label="Nama Kondisi"
              placeholder="Contoh: Baik, Rusak Ringan, Rusak Berat"
              value={namaKondisi}
              onChange={(v) => setNamaKondisi(String(v))}
            />
            <TextAreaInput
              label="Keterangan (opsional)"
              placeholder="Contoh: Asset dalam kondisi normal dan siap digunakan"
              value={ketKondisi}
              onChange={(v) => setKetKondisi(String(v))}
            />
          </div>
          <div className="flex gap-2 pt-4">
            <ActionButton
              variant="secondary"
              className="w-40 justify-center"
              onClick={() => setOpenForm(false)}
            >
              Tutup
            </ActionButton>
            <ActionButton
              variant="secondary"
              className="w-40 justify-center"
              onClick={handleSimpan}
            >
              {editId ? "Update Kondisi" : "Simpan Kondisi"}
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
              <th className="px-4 py-3">Kondisi</th>
              <th className="px-4 py-3">Keterangan</th>
              <th className="px-4 py-3 w-32">Status</th>
            </tr>
          </thead>
          <tbody>
            {listKondisi.map((kondisi, index) => (
              <tr
                key={kondisi.id}
                className="border-t hover:bg-gray-50 dark:hover:bg-white/5 transition"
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
                            setEditId(kondisi.id);
                            setNamaKondisi(kondisi.name);
                            setKetKondisi(kondisi.description || "");
                            setOpenForm(true);
                          },
                        },
                        {
                          label: kondisi.is_active
                            ? "Nonaktifkan"
                            : "Aktifkan",
                          icon: <Power size={16} />,
                          onClick: () => {

                            setTargetAction({
                              id: kondisi.id,
                              action: "toggle",
                              nextStatus: !kondisi.is_active,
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
                              id: kondisi.id,
                              action: "delete",
                            });
                            setOpenModal(true);
                          },
                        },
                      ]}
                    />
                    <span
                      className={`font-semibold ${
                        kondisi.is_active
                          ? "text-emerald-600"
                          : "text-gray-400 line-through"
                      }`}
                    >
                      {kondisi.name}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 opacity-70">
                  {kondisi.description || "-"}
                </td>
                <td className="px-4 py-3">
                  <StatusPill active={kondisi.is_active} />
                </td>
              </tr>
            ))}
            {!loading && listKondisi.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-12 opacity-50">
                  Belum ada kondisi asset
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
              className="w-40 justify-center"
              onClick={() => setOpenModal(false)}
            >
              Batal
            </ActionButton>
            <ActionButton
              variant="destructive"
              className="w-40 justify-center"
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