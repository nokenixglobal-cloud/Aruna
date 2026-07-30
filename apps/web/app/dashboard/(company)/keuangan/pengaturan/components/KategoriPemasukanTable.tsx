//==========================================================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\components\KategoriPemasukanTable.tsx
//==========================================================================================

"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import BaseModal from "@/components/modals/BaseModal";

// ================= TYPE =================
type JenisPemasukan = {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
};

type KategoriPemasukan = {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  types: JenisPemasukan[];
};

type ActionTarget = {
  id: string;
  entity: "kategori" | "jenis";
  action: "toggle" | "delete";
  nextStatus?: boolean;
};

export default function KategoriPemasukanTable() {
  const [tenantId, setTenantId] = useState<string | null>(null);

  const [openFormKategori, setOpenFormKategori] = useState(false);
  const [openFormJenis, setOpenFormJenis] = useState<string | null>(null);

  const [namaKategori, setNamaKategori] = useState("");
  const [ketKategori, setKetKategori] = useState("");

  const [namaJenis, setNamaJenis] = useState("");
  const [ketJenis, setKetJenis] = useState("");

  const [listKategori, setListKategori] = useState<KategoriPemasukan[]>([]);
  const [loading, setLoading] = useState(false);

  const [openModal, setOpenModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [targetAction, setTargetAction] = useState<ActionTarget | null>(null);

  // ================= LOAD PROFILE =================
  useEffect(() => {
    const loadProfile = async () => {
      const res = await fetch(`/api/auth/user/me`, {
        cache: "no-store",
        credentials: "include",
      });
      if (!res.ok) return;
      const profile = await res.json();
      setTenantId(profile?.user?.tenant_id ?? profile?.user?.tenant_uuid ?? null);
    };
    loadProfile();
  }, []);

  // ================= FETCH =================
  const fetchKategori = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/company/accounting/income-categories`, {
        cache: "no-store",
        credentials: "include",
      });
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
          types: Array.isArray(k.types)
            ? k.types.map((t: any) => ({
                ...t,
                is_active: Boolean(t.is_active),
              }))
            : [],
        }))
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tenantId) fetchKategori();
  }, [tenantId]);

  // ================= CREATE =================
  const handleSimpanKategori = async () => {
    if (!namaKategori.trim()) return;

    await fetch(`/api/company/accounting/income-categories`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: namaKategori,
        description: ketKategori,
      }),
    });

    setNamaKategori("");
    setKetKategori("");
    setOpenFormKategori(false);
    fetchKategori();
  };

  const handleSimpanJenis = async (categoryId: string) => {
    if (!namaJenis.trim()) return;

    await fetch(`/api/company/accounting/income-types`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId,
        name: namaJenis,
        description: ketJenis,
      }),
    });

    setNamaJenis("");
    setKetJenis("");
    setOpenFormJenis(null);
    fetchKategori();
  };

  // ================= ACTION =================
  const handleConfirmAction = async () => {
    if (!targetAction) return;

    const { id, entity, action, nextStatus } = targetAction;

    const baseUrl =
      entity === "kategori"
        ? `/api/company/accounting/income-categories/${id}`
        : `/api/company/accounting/income-types/${id}`;

    if (action === "delete") {
      await fetch(baseUrl, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-tenant-password": passwordInput,
        },
      });
    } else {
      await fetch(baseUrl, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_active: nextStatus,
          password: passwordInput,
        }),
      });
    }

    setPasswordInput("");
    setTargetAction(null);
    setOpenModal(false);
    fetchKategori();
  };

  return (
    <div className="space-y-6">

      {!openFormKategori && (
        <div className="flex justify-center">
          <ActionButton
            variant="primary"
            className="min-w-[240px]"
            onClick={() => setOpenFormKategori(true)}
          >
            + Kategori Pemasukan
          </ActionButton>
        </div>
      )}

      {openFormKategori && (
        <div className="rounded-xl border p-6 space-y-6 bg-white dark:bg-black/20">
          <div className="grid md:grid-cols-2 gap-4">
            <TextInput
              label="Nama Kategori"
              value={namaKategori}
              onChange={(v) => setNamaKategori(String(v))}
            />
            <TextAreaInput
              label="Keterangan (opsional)"
              value={ketKategori}
              onChange={(v) => setKetKategori(String(v))}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <ActionButton variant="outline" onClick={() => setOpenFormKategori(false)}>
              Tutup
            </ActionButton>
            <ActionButton variant="primary" onClick={handleSimpanKategori}>
              Simpan Kategori
            </ActionButton>
          </div>
        </div>
      )}

      {/* ================= LIST ================= */}
      <div className="space-y-4">
        {listKategori.map((kategori, index) => (
          <div key={kategori.id} className="rounded-xl border bg-white dark:bg-black/20">
            <div className="flex justify-between items-center p-4">
              <div className="flex items-center gap-3">
                <span className="opacity-50 text-sm">
                  {String(index + 1).padStart(2, "0")}.
                </span>

                <RowActionMenu
                  isActive={kategori.is_active}
                  onToggle={() => {
                    setTargetAction({
                      id: kategori.id,
                      entity: "kategori",
                      action: "toggle",
                      nextStatus: !kategori.is_active,
                    });
                    setOpenModal(true);
                  }}
                  onDelete={() => {
                    setTargetAction({
                      id: kategori.id,
                      entity: "kategori",
                      action: "delete",
                    });
                    setOpenModal(true);
                  }}
                />

                <span className={`font-semibold ${kategori.is_active ? "text-emerald-600" : "text-gray-400 line-through"}`}>
                  {kategori.name}
                </span>

                <StatusPill active={kategori.is_active} />
              </div>

              <ActionButton
                variant="secondary"
                icon={Plus}
                onClick={() => setOpenFormJenis(openFormJenis === kategori.id ? null : kategori.id)}
              >
                Tambah Jenis
              </ActionButton>
            </div>

            {kategori.types.length > 0 && (
              <div className="px-8 pb-4 space-y-2">
                {kategori.types.map((t, i) => (
                  <div key={t.id} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-3">
                      <span className="opacity-50">{i + 1}.</span>

                      <RowActionMenu
                        isActive={t.is_active}
                        onToggle={() => {
                          setTargetAction({
                            id: t.id,
                            entity: "jenis",
                            action: "toggle",
                            nextStatus: !t.is_active,
                          });
                          setOpenModal(true);
                        }}
                        onDelete={() => {
                          setTargetAction({
                            id: t.id,
                            entity: "jenis",
                            action: "delete",
                          });
                          setOpenModal(true);
                        }}
                      />

                      <span className={`font-medium ${t.is_active ? "text-gray-700 dark:text-gray-300" : "text-gray-400 line-through"}`}>
                        {t.name}
                      </span>

                      <StatusPill active={t.is_active} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {openFormJenis === kategori.id && (
              <div className="p-4 border-t space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <TextInput label="Nama Jenis" value={namaJenis} onChange={(v) => setNamaJenis(String(v))} />
                  <TextAreaInput label="Keterangan (opsional)" value={ketJenis} onChange={(v) => setKetJenis(String(v))} />
                </div>

                <div className="flex gap-2">
                  <ActionButton variant="outline" onClick={() => setOpenFormJenis(null)}>
                    Tutup
                  </ActionButton>
                  <ActionButton variant="primary" onClick={() => handleSimpanJenis(kategori.id)}>
                    Simpan Jenis
                  </ActionButton>
                </div>
              </div>
            )}
          </div>
        ))}

        {!loading && listKategori.length === 0 && (
          <div className="text-center opacity-50 py-10">
            Belum ada kategori pemasukan
          </div>
        )}
      </div>

      {/* ================= MODAL ================= */}
      <BaseModal open={openModal} onClose={() => setOpenModal(false)} title="Konfirmasi Aksi">
        <div className="space-y-4">
          <p className="text-sm">
            Masukkan password <strong>owner</strong> untuk melanjutkan aksi ini.
          </p>

          <TextInput
            type="password"
            label="Password Owner"
            placeholder="********"
            value={passwordInput}
            onChange={(v) => setPasswordInput(String(v))}
          />

          <div className="flex justify-end gap-2 pt-2">
            <ActionButton variant="outline" onClick={() => setOpenModal(false)}>
              Batal
            </ActionButton>
            <ActionButton variant="destructive" onClick={handleConfirmAction}>
              Konfirmasi
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
