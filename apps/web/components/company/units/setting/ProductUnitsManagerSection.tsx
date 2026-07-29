//================================================================================
// D:\aruna\apps\web\components\company\units\setting\ProductUnitsManagerSection.tsx
//================================================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Trash2, Power, ChevronDown, ChevronRight, Ruler } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDashboardData } from "@/app/dashboard/DashboardDataContext";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type ProductUnit = {
  id: string;
  name: string;
  symbol?: string;
  description?: string;
  is_active?: boolean;
  scope?: "system" | "tenant";
  is_custom?: boolean;
};

interface Props {
  showHeader?: boolean;
  unitId?: string;
  scope?: "tenant" | "unit";
  allowCustom?: boolean;
}

export default function ProductUnitsManagerSection({
  showHeader = true,
  unitId,
  scope = "tenant",
  allowCustom = true,
}: Props) {
  const { user } = useDashboardData();
  const tenantId = user?.tenant_id;
  const router = useRouter();

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  /* ================= STATE ================= */
  const [masterUnits, setMasterUnits] = useState<ProductUnit[]>([]);
  const [customUnits, setCustomUnits] = useState<ProductUnit[]>([]);
  const [customIdMap, setCustomIdMap] = useState<Record<string, string>>({});

  const allUnits = [...masterUnits, ...customUnits];

  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);

  const [openList, setOpenList] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [customMode, setCustomMode] = useState(false);

  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [description, setDescription] = useState("");

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [openModal, setOpenModal] = useState(false);

  /* ================= BASE PATH ================= */
  const basePath =
    scope === "unit" && unitId
      ? `${API}/tenant/${tenantId}/units/${unitId}/product-units`
      : `${API}/tenant/${tenantId}/product-units`;

  /* ================= LOAD ================= */
  const loadData = async () => {
    if (!unitId) return;

    const res = await fetch(
      `${API}/marketplace/product-units/unit/${unitId}`,
      {
        credentials: "include",
        cache: "no-store",
      }
    );

    if (!res.ok) return;

    const result = await res.json();
    setMasterUnits(result.data ?? result ?? []);
  };

  useEffect(() => {
    if (!unitId) return;
    loadData();
  }, [tenantId, unitId, scope]);

  /* ================= DERIVED ================= */
  const availableUnits = allUnits.filter(
    (u) => !selectedUnits.includes(String(u.id))
  );

  const loadConfig = async () => {
    const res = await fetch(
      `${API}/tenant/unit/${unitId}/product-units/configuration`,
      { credentials: "include" }
    );

    if (!res.ok) return;

    const json = await res.json();
    const data = json?.data || [];

    setSelectedUnits(data.map((d:any)=>String(d.product_unit_id)));
  };

  useEffect(() => {
    if (!tenantId || !unitId) return;
    loadData();
    loadConfig();
  }, [tenantId, unitId]);

  /* ================= ADD ================= */
  const handleAddUnit = () => {
    if (customMode) {
      if (!name.trim()) return;

      const newId = `custom-unit-${Date.now()}`;

      const newUnit: ProductUnit = {
        id: newId,
        name,
        symbol,
        description,
        is_custom: true,
      };

      setCustomUnits((prev) => [...prev, newUnit]);

      setSelectedUnits((prev) =>
        prev.includes(newId) ? prev : [...prev, newId]
      );
    } else {
      if (!selectedUnitId) return;

      const id = String(selectedUnitId);

      setSelectedUnits((prev) =>
        prev.includes(id) ? prev : [...prev, id]
      );
    }

    setSelectedUnitId(null);
    setName("");
    setSymbol("");
    setDescription("");
    setOpenForm(false);
    setCustomMode(false);
  };
  /* ================= ACTION ================= */
  const handleToggle = async (item: ProductUnit, val: boolean) => {
    if (item.is_custom) return;

    const url =
      item.scope === "system"
        ? `${basePath}/system/${item.id}/toggle`
        : `${basePath}/${item.id}/toggle`;

    await fetch(url, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: val }),
    });

    loadData();
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    await fetch(`${basePath}/${deleteId}`, {
      method: "DELETE",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: passwordInput }),
    });

    await loadData();
    setDeleteId(null);
    setPasswordInput("");
    setOpenModal(false);
  };

/* ================= HANDLE SAVE CONFIG ================= */  
const handleSaveConfiguration = async () => {
  try {
    if (!selectedUnits.length) {
      alert("Pilih minimal 1 satuan");
      return;
    }

    const newUnitMap: Record<string, string> = {};

    const customSelectedUnits: ProductUnit[] = selectedUnits
      .filter((id) => id.startsWith("custom-unit-"))
      .map((id) => customUnits.find((u) => u.id === id))
      .filter((u): u is ProductUnit => !!u);

    /* ================= CREATE CUSTOM ================= */
    for (const u of customSelectedUnits) {
      try {
        const res = await fetch(
          `${API}/marketplace/product-units?unit_uuid=${unitId}`,
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: u.name,
              symbol: u.symbol,
              description: u.description,
            }),
          }
        );

        const json = await res.json();
        const createdId = json?.data?.id || json?.id;

        if (res.ok && createdId) {
          newUnitMap[u.id] = createdId;

          setCustomIdMap((prev) => ({
            ...prev,
            [u.id]: createdId,
          }));
        }
      } catch (err) {
        console.error("CREATE UNIT ERROR:", err);
        continue;
      }
    }
      /* ================= REPLACE ID ================= */
      const updatedIds = selectedUnits.map((id) =>
        newUnitMap[id] ? newUnitMap[id] : id
      );

      /* ================= FILTER VALID ================= */
      const finalIds = updatedIds.filter(
        (id) => id && !id.startsWith("custom-unit-")
      );

      const uniqueIds = Array.from(new Set(finalIds));

      if (!uniqueIds.length) {
        alert("Tidak ada unit valid");
        return;
      }

      /* ================= SAVE CONFIG ================= */
      const url = `${API}/tenant/unit/${unitId}/product-units/configuration`;

      await fetch(url, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unit_ids: uniqueIds,
        }),
      });

      alert("Konfigurasi berhasil disimpan");
      window.location.reload();

    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan konfigurasi");
    }
  };

  /* ================= UI ================= */
  return (
    <div className="px-2 pb-24 space-y-6">

      {showHeader && (
        <PageHeader
          title="Satuan Produk"
          subtitle="Pilih & kelola satuan"
          icon={<Ruler size={24} />}
          gradient
          className="mt-3"    
          actions={
            <ActionButton variant="secondary" icon={ArrowLeft} onClick={() => router.back()}>
              Kembali
            </ActionButton>
          }
        />
      )}

      {!openForm && (
        <ActionButton onClick={() => setOpenForm(true)}>
          + Tambah Satuan
        </ActionButton>
      )}

      {openForm && (
        <GlassCard className="p-6 space-y-4">

          {/* ===== SINGLE ROW ===== */}
          <div className="grid grid-cols-12 gap-3">
            {!customMode ? (
              <>
                <div className="col-span-3">
                  <AutoCompleteInput
                    label="Satuan"
                    mode="local"
                    options={availableUnits}
                    value={selectedUnitId}
                    valueKey="id"
                    labelKey="name"
                    onChange={(val, item) => {
                      setSelectedUnitId(val);
                      setSymbol(item?.symbol || "");
                      setName(item?.name || "");
                      setDescription(item?.description || "");
                    }}
                  />
                </div>

                <div className="col-span-2">
                  <TextInput
                    label="Simbol"
                    value={symbol}
                    onChange={(v) => setSymbol(String(v))}
                  />
                </div>

                <div className="col-span-7">
                  <TextInput
                    label="Keterangan"
                    value={description}
                    onChange={(v) => setDescription(String(v))}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="col-span-3">
                  <TextInput
                    label="Nama"
                    value={symbol}
                    onChange={(v) => setSymbol(String(v))}
                  />
                </div>
                <div className="col-span-2">
                  <TextInput
                    label="Simbol"
                    value={name}
                    onChange={(v) => setName(String(v))}
                  />
                </div>
                <div className="col-span-7">
                  <TextInput
                    label="Keterangan"
                    value={description}
                    onChange={(v) => setDescription(String(v))}
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex gap-2 flex-wrap">
            <ActionButton
              variant="outline"
              onClick={() => {
                setOpenForm(false);
                setCustomMode(false);
                setSelectedUnitId(null);
                setName("");
                setSymbol("");
                setDescription("");
              }}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="secondary"
              onClick={() => setCustomMode(!customMode)}
            >
              {customMode ? "Pilih dari Master" : "Custom"}
            </ActionButton>

            <ActionButton onClick={handleAddUnit}>
              Tambahkan
            </ActionButton>
          </div>
        </GlassCard>
      )}

      <GlassCard>
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpenList(!openList)}>
              {openList ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            <span className="font-semibold">Daftar Satuan Terpilih</span>
          </div>
        </div>

        {openList && (
          <div className="px-6 pb-4 space-y-2">
            {selectedUnits.map((id, i) => {
              const item = allUnits.find((u) => u.id === id);
              if (!item) return null;

              return (
                <GlassCard key={id} className="px-4 py-3 text-sm">
                  <div className="flex items-center justify-between">

                    <div className="flex items-center gap-3">
                      <span className="opacity-50">{i + 1}.</span>

                      <RowActionMenu
                        actions={[
                          {
                            label: item.is_active ? "Nonaktifkan" : "Aktifkan",
                            icon: <Power size={16} />,
                            onClick: () => handleToggle(item, !item.is_active),
                          },
                          {
                            label: "Hapus",
                            icon: <Trash2 size={16} />,
                            danger: true,
                            onClick: async () => {
                              if (!confirm("Yakin hapus satuan ini?")) return;

                              try {
                                let realId = id;

                                // 🔥 kalau custom → pakai id DB hasil create
                                if (id.startsWith("custom-unit-")) {
                                  realId = customIdMap[id];
                                }

                                if (!realId) return;

                                // ================= 1. UPDATE CONFIG =================
                                const updatedIds = selectedUnits
                                  .filter((v) => v !== id)
                                  .map((v) =>
                                    v.startsWith("custom-unit-") ? customIdMap[v] : v
                                  )
                                  .filter(Boolean);

                                await fetch(
                                  `${API}/tenant/unit/${unitId}/product-units/configuration`,
                                  {
                                    method: "PUT",
                                    credentials: "include",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                      unit_ids: updatedIds,
                                    }),
                                  }
                                );

                                // ================= 2. DELETE MASTER =================
                                await fetch(`${API}/marketplace/product-units/unit/${unitId}/${realId}`, {
                                  method: "DELETE",
                                  credentials: "include",
                                });

                                // ================= UPDATE UI =================
                                setSelectedUnits((prev) =>
                                  prev.filter((v) => v !== id)
                                );

                                setCustomUnits((prev) =>
                                  prev.filter((u) => u.id !== id)
                                );

                              } catch (err) {
                                console.error("DELETE ERROR:", err);
                              }
                            },
                          },
                        ]}
                      />

                      <div className="flex items-center gap-3">
                        <div className="flex items-center text-sm flex-wrap">
                          <span className="font-semibold">{item.name}</span>

                          {item.symbol && (
                            <>
                              <span className="mx-3 opacity-40">||</span>
                              <span>{item.symbol}</span>
                            </>
                          )}

                          {item.description && (
                            <>
                              <span className="mx-3 opacity-40">||</span>
                              <span className="opacity-60">{item.description}</span>
                            </>
                          )}
                        </div>
                        <StatusPill active={item.is_active ?? true} />
                      </div>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}

        <div className="flex justify-end pt-4">
          <ActionButton onClick={handleSaveConfiguration}>
            Simpan Konfigurasi
          </ActionButton>
        </div>
      </GlassCard>

      <BaseModal open={openModal} onClose={() => setOpenModal(false)} title="Konfirmasi Hapus">
        <TextInput type="password" label="Password" value={passwordInput} onChange={v => setPasswordInput(String(v))} />
        <div className="flex justify-end gap-2 mt-4">
          <ActionButton variant="outline" onClick={() => setOpenModal(false)}>Batal</ActionButton>
          <ActionButton variant="destructive" onClick={handleDelete}>Hapus</ActionButton>
        </div>
      </BaseModal>

    </div>
  );
}