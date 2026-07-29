//==============================================================================
// D:\aruna\apps\web\components\company\units\setting\WarehouseSettingsSection.tsx
//==============================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Warehouse,
  ArrowLeft,
  Trash2,
  Pencil,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type Gudang = {
  id: string;
  kode?: string;
  nama: string;
  kapasitas?: string;
  product_unit_id?: string;  
  suhu?: string;
  alamat: string;
  is_active?: boolean;
};

interface Props {
  showHeader?: boolean;
  entityLabel: string;
  entityId: string;
  fetchUrl: string;
  saveUrl: string;
  backUrl?: string;
  itemLabel?: string;
}

export default function WarehouseSettingsSection({
  showHeader = true,
  entityLabel,
  entityId,
  fetchUrl,
  saveUrl,
  backUrl,
  itemLabel = "Gudang",
}: Props) {
  const router = useRouter();

  const [data, setData] = useState<Gudang[]>([]);
  const [openList, setOpenList] = useState(true);
  const [openForm, setOpenForm] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [kapasitas, setKapasitas] = useState("");
  const [suhu, setSuhu] = useState("");
  const [productUnitId, setProductUnitId] = useState("");
  const [productUnits, setProductUnits] = useState<any[]>([]);  
  const [alamat, setAlamat] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);

  /* ================= LOAD ================= */
  const loadData = async () => {
    const res = await fetch(fetchUrl, { credentials: "include" });
    if (!res.ok) return;

    const json = await res.json();
    const list = Array.isArray(json) ? json : json.data || [];

    setData(
      list.map((g: any) => ({
        id: g.id,
        nama: g.name,
        kode: g.code,
        kapasitas: g.capacity,
        suhu: g.temperature,
        product_unit_id: g.product_unit_id,        
        alamat: g.address,
        is_active: g.is_active,
      }))
    );
  };

  useEffect(() => {
    if (entityId) loadData();
  }, [fetchUrl, entityId]);

// ================= LOAD PRODUCT UNITS =================
  const API = process.env.NEXT_PUBLIC_API_URL;
  const loadUnits = async () => {
    const res = await fetch(
      `${API}/tenant/unit/${entityId}/product-units/configuration`,
      {
        credentials: "include",
        cache: "no-store",
      }
    );

    if (!res.ok) return;
    const json = await res.json();
    const raw = json?.data || [];
    setProductUnits(
      raw.map((u: any) => ({
        value: String(u.product_unit_id),
        label: String(
          u.symbol ||
          u.name ||
          "-"
        ),
      }))
    );
  };

  useEffect(() => {
    if (entityId) loadUnits();
  }, [entityId]);

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!nama) return;
  const payload: any = {
    name: nama,
    code: kode,
    address: alamat,

    capacity: kapasitas
      ? Number(
          String(kapasitas)
            .replace(/\./g, "")
            .replace(",", ".")
        )
      : 0,

    temperature: suhu
      ? Number(String(suhu).replace(",", "."))
      : null,

    product_unit_id:
      productUnitId || null,

    is_active: isActive,
  };
    await fetch(
      editId
        ? `${saveUrl}/${editId}`
        : saveUrl,
      {
        method: editId ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    await loadData();
    resetForm();
  };

  /* ================= DELETE ================= */
  const handleDelete = async () => {
    if (!deleteId) return;

    await fetch(`${saveUrl}/${deleteId}`, {
      method: "DELETE",
      credentials: "include",
    });

    setOpenModal(false);
    setDeleteId(null);
    await loadData();
  };

  /* ================= RESET ================= */
  const resetForm = () => {
    setKode("");
    setNama("");
    setKapasitas("");
    setProductUnitId(""); 
    setSuhu("");   
    setAlamat("");
    setIsActive(true);
    setEditId(null);
    setOpenForm(false);
  };

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      {showHeader && (
        <PageHeader
          title={`Pengaturan ${itemLabel} (${entityLabel})`}
          subtitle={`ID: ${entityId}`}
          icon={<Warehouse size={24} />}
          gradient
          className="mt-3"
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
      )}

      {/* ================= ADD BUTTON ================= */}
      {!openForm && (
        <ActionButton onClick={() => setOpenForm(true)}>
          + Tambah
        </ActionButton>
      )}

      {/* ================= FORM ================= */}
      {openForm && (
        <GlassCard className="p-6 space-y-4">
          <div className="grid md:grid-cols-6 gap-4">
            <div className="md:col-span-1">
              <TextInput
                label="Kode"
                value={kode}
                onChange={v => setKode(String(v))}
              />
            </div>

            <div className="md:col-span-2">
              <TextInput
                label="Nama"
                value={nama}
                onChange={v => setNama(String(v))}
              />
            </div>

            <div className="md:col-span-1">
              <TextInput
                label="Kapasitas"
                value={kapasitas}
                format="decimal2"
                className="text-right"
                onChange={v => setKapasitas(String(v))}
              />
            </div>

            <div className="md:col-span-2">
              <SelectPremium
                label="Satuan"
                options={productUnits}
                value={productUnitId}
                onChange={(v:any) =>
                  setProductUnitId(String(v))
                }
              />
            </div>

<div className="md:col-span-6 grid md:grid-cols-6 gap-4">
  <div className="md:col-span-1">
    <TextInput
      label="Suhu Celsius"
      value={suhu}
      onChange={v => setSuhu(String(v))}
    />
  </div>

  <div className="md:col-span-5">
    <TextInput
      label="Alamat"
      value={alamat}
      onChange={v => setAlamat(String(v))}
    />
  </div>
</div>
          </div>
          
          <div className="flex gap-2">
            <ActionButton variant="outline" onClick={resetForm}>
              Batal
            </ActionButton>
            <ActionButton onClick={handleSave}>
              {editId ? "Update" : "Simpan"}
            </ActionButton>
          </div>
        </GlassCard>
      )}

      {/* ================= LIST ================= */}
      <GlassCard>
        <div className="flex items-center gap-3 p-4">
          <button onClick={() => setOpenList(!openList)}>
            {openList ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          <span className="font-semibold">Daftar</span>
        </div>

        {openList && (
          <div className="px-6 pb-4 space-y-2">
            {data.map((g, i) => (
              <GlassCard key={g.id} className="px-4 py-3 text-sm">
                <div className="flex justify-between items-center">

                  <div className="flex items-center gap-3">
                    <span className="opacity-50">{i + 1}.</span>

                    <RowActionMenu
                      actions={[
                        {
                          label: "Edit",
                          icon: <Pencil size={16} />,
                          onClick: () => {
                            setEditId(g.id);
                            setKode(g.kode || "");
                            setNama(g.nama);
                            setKapasitas(g.kapasitas || "");
                            setProductUnitId(g.product_unit_id || "");
                            setAlamat(g.alamat);
                            setIsActive(g.is_active ?? true);
                            setOpenForm(true);
                          },
                        },
                        {
                          label: "Hapus",
                          icon: <Trash2 size={16} />,
                          danger: true,
                          onClick: () => {
                            setDeleteId(g.id);
                            setOpenModal(true);
                          },
                        },
                      ]}
                    />

                      <div>
                        <div className="flex items-center flex-wrap gap-2 text-sm">
                          <span className="font-semibold">{g.nama}</span>

                          <span className="opacity-40">||</span>
                          <span>{g.kode}</span>

                          <span className="opacity-40">||</span>
                          <span>
                            {Number(g.kapasitas || 0).toLocaleString("id-ID", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{" "}
                            {
                              productUnits.find(
                                (u: any) =>
                                  String(u.value) ===
                                  String(g.product_unit_id)
                              )?.label || ""
                            }
                          </span>

                          <span className="opacity-40">||</span>
                          <span className="opacity-60">{g.alamat}</span>
                        </div>
                      </div>
                    </div>
                  <StatusPill active={g.is_active} />
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </GlassCard>

      {/* ================= MODAL DELETE ================= */}
      <BaseModal open={openModal} onClose={() => setOpenModal(false)} title="Konfirmasi Hapus">
        <div className="flex justify-end gap-2">
          <ActionButton variant="outline" onClick={() => setOpenModal(false)}>
            Batal
          </ActionButton>
          <ActionButton variant="danger" onClick={handleDelete}>
            Hapus
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}