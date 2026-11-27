//===================================================
// apps\web\app\admin\master\company-types\page.tsx
//===================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, AlignLeft, Building2, Check, Hash, Plus, Trash2, Pencil, Power, ChevronDown, ChevronRight, X } from "lucide-react";
import { useRouter } from "next/navigation";

import Drawer from "@/components/Drawer";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type CompanyType = {
  id: string;
  kode: string;
  nama: string;
  description?: string | null;
  is_active: boolean;
};

export default function CompanyTypesPage() {
  const router = useRouter();

  const [data, setData] = useState<CompanyType[]>([]);

  const [openList, setOpenList] = useState(true);
  const [openForm, setOpenForm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [editId, setEditId] = useState<string | null>(null);

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [description, setDescription] = useState("");

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [actionType, setActionType] = useState<"delete" | "toggle" | null>(null);

  const loadData = async () => {
    const res = await fetch("/api/master/company-types", {
      cache: "no-store",
      credentials: "include",
    });

    if (!res.ok) return;

    const result = await res.json();
    setData(result || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  function closeForm() {
    setKode("");
    setNama("");
    setDescription("");
    setEditId(null);
    setSaveError("");
    setOpenForm(false);
  }

  const handleSave = async () => {
    if (!kode.trim() || !nama.trim() || saving) return;

    const url = editId
      ? `/api/system/settings/company-types/${editId}`
      : "/api/system/settings/company-types";

    setSaving(true);
    setSaveError("");

    try {
      const response = await fetch(url, {
        method: editId ? "PUT" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kode: kode.trim(), nama: nama.trim(), description: description.trim() }),
      });

      if (!response.ok) {
        setSaveError("Data gagal disimpan. Periksa kode dan nama, lalu coba lagi.");
        return;
      }

      closeForm();
      void loadData().catch(console.error);
    } catch {
      setSaveError("Tidak dapat menghubungi server. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirm = async () => {
    if (!deleteId) return;

    if (actionType === "delete") {
      await fetch(`/api/system/settings/company-types/${deleteId}`, {
        method: "POST",
        credentials: "include",
      });
    }

    if (actionType === "toggle") {
      await fetch(`/api/system/settings/company-types/${deleteId}/toggle`, {
        method: "PATCH",
        credentials: "include",
      });
    }

    await loadData();
    setOpenModal(false);
  };

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Bentuk Badan Usaha"
        subtitle="Kelola daftar bentuk badan usaha yang digunakan dalam konfigurasi sistem."
        icon={Building2}
        actions={
          <ActionButton variant="secondary" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      <GlassCard>
        <button
          type="button"
          aria-expanded={openList}
          onClick={() => setOpenList((expanded) => !expanded)}
          className="flex w-full items-center gap-2 rounded-lg p-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--primary)] sm:gap-3"
        >
          <span className="flex size-4 shrink-0 items-center text-[var(--text-muted)] sm:size-5">
            {openList ? <ChevronDown size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
          </span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)] sm:size-10">
            <Building2 size={19} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-base font-semibold text-[var(--fg)]">Daftar Company Types</span>
            <span className="mt-0.5 block text-xs text-[var(--text-soft)]">Bentuk badan usaha yang terdaftar beserta statusnya.</span>
          </span>
        </button>

        {openList && (
          <ul className="ml-20 mr-4 divide-y divide-[var(--border-soft)] border-t border-[var(--border-soft)] pb-2 sm:ml-[6.25rem]">
            {data.map((item, i) => (
              <li key={item.id} className="py-3 text-sm">
                <div className="flex min-w-0 items-center justify-between gap-2 sm:gap-4">

                  <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                    <span className="hidden w-6 shrink-0 text-xs tabular-nums text-[var(--text-muted)] sm:block">{i + 1}.</span>

                    <RowActionMenu
                      actions={[
                        {
                          label: item.is_active ? "Nonaktifkan" : "Aktifkan",
                          icon: <Power size={16} />,
                          onClick: () => {
                            setActionType("toggle");
                            setDeleteId(item.id);
                            setOpenModal(true);
                          }
                        },
                        {
                          label: "Edit",
                          icon: <Pencil size={16} />,
                          onClick: () => {
                            setEditId(item.id);
                            setKode(item.kode);
                            setNama(item.nama);
                            setDescription(item.description || "");
                            setOpenForm(true);
                          }
                        },
                        {
                          label: "Hapus",
                          icon: <Trash2 size={16} />,
                          danger: true,
                          onClick: () => {
                            setActionType("delete");
                            setDeleteId(item.id);
                            setOpenModal(true);
                          }
                        }
                      ]}
                    />

                    <div className="min-w-0">
                      <div className="break-words font-semibold text-[var(--fg)]">{item.nama}</div>
                      <div className="text-xs text-[var(--text-soft)]">Kode: {item.kode}</div>
                      {item.description && (
                        <div className="break-words text-xs text-[var(--text-soft)]">{item.description}</div>
                      )}
                    </div>
                  </div>

                  <StatusPill active={item.is_active} className="shrink-0" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      <StickyActionCard
        icon={<Building2 size={18} />}
        title="Master Bentuk Badan Usaha"
        description="Tambahkan bentuk badan usaha untuk digunakan dalam konfigurasi Company dan Onboarding."
        action={<ActionButton icon={Plus} onClick={() => setOpenForm(true)}>Badan Usaha</ActionButton>}
      />

      <Drawer
        open={openForm}
        onClose={closeForm}
        size="md"
        title={editId ? "Edit Bentuk Badan Usaha" : "Tambah Badan Usaha"}
        description="Isi kode dan nama bentuk badan usaha. Keterangan bersifat opsional."
        showClose={!saving}
        closeOnEscape={!saving}
        closeOnOverlayClick={!saving}
        footer={
          <div className="grid grid-cols-2 gap-2">
            <ActionButton variant="outline" icon={X} fullWidth disabled={saving} onClick={closeForm}>
              Batal
            </ActionButton>
            <ActionButton icon={Check} fullWidth loading={saving} disabled={saving || !kode.trim() || !nama.trim()} onClick={handleSave}>
              Simpan
            </ActionButton>
          </div>
        }
      >
        <div className="space-y-4">
          <TextInput
            label="Kode"
            placeholder="Contoh: PT"
            iconLeft={<Hash size={16} />}
            value={kode}
            onChange={setKode}
            disabled={saving}
          />
          <TextInput
            label="Nama"
            placeholder="Contoh: Perseroan Terbatas"
            iconLeft={<Building2 size={16} />}
            value={nama}
            onChange={setNama}
            disabled={saving}
          />
          <TextInput
            label="Keterangan"
            placeholder="Contoh: Badan usaha berbadan hukum"
            iconLeft={<AlignLeft size={16} />}
            value={description}
            onChange={setDescription}
            disabled={saving}
          />
          {saveError && <p role="alert" className="text-xs text-[var(--danger)]">{saveError}</p>}
        </div>
      </Drawer>

      <BaseModal open={openModal} onClose={() => setOpenModal(false)} title="Konfirmasi">
        <div className="flex justify-end gap-2">
          <ActionButton variant="outline" onClick={() => setOpenModal(false)}>Batal</ActionButton>
          <ActionButton onClick={handleConfirm}>Konfirmasi</ActionButton>
        </div>
      </BaseModal>

    </div>
  );
}
