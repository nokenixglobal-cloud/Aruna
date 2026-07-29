//===========================================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\pengaturan-keuangan\kategori-pemasukan\page.tsx
//===========================================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { 
  ArrowLeft, 
  ChartNoAxesGantt, 
  Power, 
  Trash2, 
  Pencil, 
  Plus, 
  ChevronDown, 
  ChevronRight 
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import GlassCard from "@/components/ui/cards/GlassCard";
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

export default function KategoriPemasukanPage() {
  const router = useRouter();

  const [openFormKategori, setOpenFormKategori] = useState(false);
  const [openFormJenis, setOpenFormJenis] = useState<string | null>(null);

  const [namaKategori, setNamaKategori] = useState("");
  const [ketKategori, setKetKategori] = useState("");
  const [editKategoriId, setEditKategoriId] = useState<string | null>(null);

  const [namaJenis, setNamaJenis] = useState("");
  const [ketJenis, setKetJenis] = useState("");

  const [editJenisId, setEditJenisId] = useState<string | null>(null);
  const [editJenisKategoriId, setEditJenisKategoriId] = useState<string | null>(null);

  const [listKategori, setListKategori] = useState<KategoriPemasukan[]>([]);
  const [loading, setLoading] = useState(false);
  const [openKategori, setOpenKategori] = useState<string | null>(null);

  // ==== MODAL STATE ====
  const [openModal, setOpenModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [targetAction, setTargetAction] = useState<ActionTarget | null>(null);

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
    fetchKategori();
  }, []);

  // ================= CREATE =================
const handleSimpanKategori = async () => {
  if (!namaKategori.trim()) return;

  // CREATE
  if (!editKategoriId) {
    await fetch(`/api/company/accounting/income-categories`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: namaKategori,
        description: ketKategori,
      }),
    });
  }

  // UPDATE
  else {
    await fetch(`/api/company/accounting/income-categories/${editKategoriId}`, {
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

const handleSimpanJenis = async (categoryId: string) => {
  if (!namaJenis.trim()) return;

  const url = editJenisId
    ? `/api/company/accounting/income-types/${editJenisId}`
    : `/api/company/accounting/income-types`;

  const method = editJenisId ? "PATCH" : "POST";

  const body = {
    categoryId: editJenisKategoriId ?? categoryId,
    name: namaJenis,
    description: ketJenis,
  };

  await fetch(url, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  setEditJenisId(null);
  setEditJenisKategoriId(null);

  setNamaJenis("");
  setKetJenis("");
  setOpenFormJenis(null);

  fetchKategori();
};

  // ================= EXECUTE CONFIRMED ACTION =================
  const handleConfirmAction = async () => {
    if (!targetAction) return;

    const { id, entity, action, nextStatus } = targetAction;

    const baseUrl =
      entity === "kategori"
        ? `/api/company/accounting/income-categories/${id}`
        : `/api/company/accounting/income-types/${id}`;

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Tenant ${passwordInput.trim()}`,
    };

    try {
      if (action === "delete") {
        await fetch(baseUrl, {
          method: "DELETE",
          credentials: "include",
          headers,
        });
      } else {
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
    } catch (err) {
      console.error("ACTION FAILED", err);
      alert("Aksi gagal diproses");
    }
  };


  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Kategori & Jenis Pemasukan"
        subtitle="Atur daftar kategori dan jenis pemasukan untuk transaksi kas masuk"
        icon={<ChartNoAxesGantt size={24} />}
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
          + Kategori Pemasukan
        </ActionButton>
      )}

      {openFormKategori && (
        <GlassCard className="p-6 space-y-6">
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
            <ActionButton
              variant="secondary" 
              className="w-40 justify-center"
              onClick={() => setOpenFormKategori(false)}
            >
              Tutup
            </ActionButton>

            <ActionButton
              type="button"
              variant="secondary"
              className="w-40 justify-center"
              onClick={handleSimpanKategori}
            >
              {editKategoriId ? "Update Kategori" : "Simpan Kategori"}
            </ActionButton>
          </div>
        </GlassCard>
      )}

      {/* ================= LIST ================= */}
      <div className="space-y-4">
        {listKategori.map((kategori, index) => (
          <GlassCard key={kategori.id}>
            <div className="flex justify-between items-center p-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    setOpenKategori(openKategori === kategori.id ? null : kategori.id)
                  }
                  className="opacity-70 hover:opacity-100"
                >
                  {openKategori === kategori.id ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  )}
                </button>
                <span className="opacity-50 text-sm">
                  {String(index + 1).padStart(2, "0")}.
                </span>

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
                      label: kategori.is_active ? "Nonaktifkan" : "Aktifkan",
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

                <StatusPill active={kategori.is_active} />
              </div>

              <ActionButton
                variant="secondary"
                icon={Plus}
                onClick={() => {
                  setEditJenisId(null);
                  setEditJenisKategoriId(null);
                  setNamaJenis("");
                  setKetJenis("");

                  setOpenKategori(kategori.id); // buka kategori

                  setOpenFormJenis(
                    openFormJenis === kategori.id ? null : kategori.id
                  );
                }}
              >
                Tambah Jenis
              </ActionButton>
            </div>

            {openKategori === kategori.id && kategori.types.length > 0 && (
              <div className="px-8 pb-4 space-y-2">
                {kategori.types.map((t, i) => (
                  <GlassCard key={t.id} className="px-4 py-3 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="opacity-50">{i + 1}.</span>
                      <RowActionMenu
                        actions={[
                          {
                            label: "Edit",
                            icon: <Pencil size={16} />,
                            onClick: () => {
                              setEditJenisId(t.id);
                              setEditJenisKategoriId(kategori.id);

                              setNamaJenis(t.name);
                              setKetJenis(t.description || "");

                              setOpenFormJenis(kategori.id);
                            },
                          },
                          {
                            label: t.is_active ? "Nonaktifkan" : "Aktifkan",
                            icon: <Power size={16} />,
                            onClick: () => {
                              setTargetAction({
                                id: t.id,
                                entity: "jenis",
                                action: "toggle",
                                nextStatus: !t.is_active,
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
                                id: t.id,
                                entity: "jenis",
                                action: "delete",
                              });
                              setOpenModal(true);
                            },
                          },
                        ]}
                      />

                      <span
                        className={`font-medium ${
                          t.is_active
                            ? "text-gray-700 dark:text-gray-300"
                            : "text-gray-400 line-through"
                        }`}
                      >
                        {t.name}
                      </span>

                      <StatusPill active={t.is_active} />

                      {t.description && (
                        <span className="opacity-60">
                          — {t.description}
                        </span>
                      )}
                    </div>
                  </GlassCard>
                ))}
              </div>
            )}

            {openKategori === kategori.id && openFormJenis === kategori.id && (
              <GlassCard className="mt-2 p-4 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <TextInput
                    label="Nama Jenis"
                    value={namaJenis}
                    onChange={(v) => setNamaJenis(String(v))}
                  />
                  <TextAreaInput
                    label="Keterangan (opsional)"
                    value={ketJenis}
                    onChange={(v) => setKetJenis(String(v))}
                  />
                </div>

                <div className="flex gap-2">
                  <ActionButton
                    variant="secondary" 
                    className="w-40 justify-center"
                    onClick={() => setOpenFormJenis(null)}
                  >
                    Tutup
                  </ActionButton>

                  <ActionButton
                    type="button"
                    variant="secondary"
                    className="w-40 justify-center"
                    onClick={() => handleSimpanJenis(kategori.id)}
                  >
                    {editJenisId ? "Update Jenis" : "Simpan Jenis"}
                  </ActionButton>
                </div>
              </GlassCard>
            )}
          </GlassCard>
        ))}

        {!loading && listKategori.length === 0 && (
          <div className="text-center opacity-50 py-10">
            Belum ada kategori pemasukan
          </div>
        )}
      </div>

      {/* ================= MODAL KONFIRMASI ================= */}
      <BaseModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Konfirmasi Aksi"
      >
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
            <ActionButton 
              variant="secondary" 
              className="w-40 justify-center"
              onClick={() => setOpenModal(false)}>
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
