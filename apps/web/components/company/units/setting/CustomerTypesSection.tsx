//========================================================================
// D:\aruna\apps\web\components\company\units\setting\CustomerTypesSection
//========================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Users,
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
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type CustomerType = {
  id: string;
  name: string;
  code?: string;
  description?: string;

  default_discount?: number;
  credit_limit?: number;
  payment_term?: number;

  is_active?: boolean;
};

interface Props {
  showHeader?: boolean;
  entityLabel: string;
  entityId: string;
  fetchUrl: string;
  saveUrl: string;
  backUrl?: string;
}

/* ================= COMPONENT ================= */
export default function CustomerTypesSection({
  showHeader = true,
  entityLabel,
  entityId,
  fetchUrl,
  saveUrl,
  backUrl,
}: Props) {
  const router = useRouter();
  const [data, setData] = useState<CustomerType[]>([]);
  const [openList, setOpenList] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [discount, setDiscount] = useState<number>(0);
  const [creditLimit, setCreditLimit] = useState<number>(0);
  const [paymentTerm, setPaymentTerm] = useState<number>(0);
  const [isActive, setIsActive] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);

  /* ================= LOAD ================= */
  const loadData = async () => {
    try {
      const res = await fetch(fetchUrl, { credentials: "include" });
      if (!res.ok) return;
      const json = await res.json();
      const list = Array.isArray(json) ? json : json.data || [];
      setData(
        list.map((item: any) => ({
          id: item.id,
          name: item.name,
          code: item.code ?? "",
          description: item.description ?? "",
          default_discount: item.default_discount ?? 0,
          credit_limit: item.credit_limit ?? 0,
          payment_term: item.payment_term ?? 0,
          is_active: item.is_active ?? true,
        }))
      );
    } catch (err) {
      console.error("Load customer types error:", err);
    }
  };
  useEffect(() => {
    if (entityId) loadData();
  }, [fetchUrl, entityId]);

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!name.trim()) return;
    if (!entityId) {
      console.error("unit_uuid kosong");
      return;
    }

  const payload: any = {
    unit_uuid: entityId,
    name: name.trim(),
    code: code || null,
    description: description || null,
    default_discount: Number(discount) || 0,
    credit_limit: Number(creditLimit) || 0,
    payment_term: Number(paymentTerm) || 0,
    is_active: isActive ?? true,
  };
    if (editId) payload.id = editId;
    await fetch(saveUrl, {
      method: editId ? "PUT" : "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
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
    setCode("");
    setName("");
    setDescription("");
    setDiscount(0);
    setCreditLimit(0);
    setPaymentTerm(0);
    setIsActive(true);
    setEditId(null);
    setOpenForm(false);
  };

  /* ================= UI ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      {/* HEADER */}
      {showHeader && (
        <PageHeader
          title={`Customer Types (${entityLabel})`}
          subtitle={`ID: ${entityId}`}
          icon={<Users size={24} />}
          gradient
          className="mt-3"          
          actions={
            <ActionButton
              variant="secondary"
              icon={ArrowLeft}
              onClick={() =>
                backUrl ? router.push(backUrl) : router.back()
              }
            >
              Kembali
            </ActionButton>
          }
        />
      )}

      {/* ADD BUTTON */}
      {!openForm && (
        <ActionButton onClick={() => setOpenForm(true)}>
          + Tambah Customer Type
        </ActionButton>
      )}

      {/* FORM */}
      {openForm && (
        <GlassCard className="p-6 space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <TextInput label="Kode" value={code} onChange={(v) => setCode(String(v))} />
            <TextInput label="Nama" value={name} onChange={(v) => setName(String(v))} />
            <TextInput label="Deskripsi" value={description} onChange={(v) => setDescription(String(v))} />
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <TextInput
              label="Default Diskon (%)"
              value={discount}
              onChange={(v) => setDiscount(Number(v) || 0)}
            />
            <TextInput
              label="Limit Kredit"
              value={creditLimit ? creditLimit.toLocaleString("id-ID") : ""}
              onChange={(v) => {
                const num = Number(String(v).replace(/\D/g, ""));
                setCreditLimit(num);
              }}
            />
            <TextInput
              label="Jatuh Tempo (Hari)"
              value={paymentTerm}
              onChange={(v) => setPaymentTerm(Number(v) || 0)}
            />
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

      {/* LIST */}
      <GlassCard>
        <div className="flex items-center gap-3 p-4">
          <button onClick={() => setOpenList(!openList)}>
            {openList ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          <span className="font-semibold">Daftar Customer Type</span>
        </div>

        {openList && (
          <div className="px-6 pb-4 space-y-2">
            {data.map((item, i) => (
              <GlassCard key={item.id} className="px-4 py-3 text-sm">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="opacity-50">{i + 1}.</span>

                    {item.code !== "UMUM" && (
                      <RowActionMenu
                        actions={[
                          {
                            label: "Edit",
                            icon: <Pencil size={16} />,
                            onClick: () => {
                              setEditId(item.id);
                              setCode(item.code ?? "");
                              setName(item.name);
                              setDescription(item.description ?? "");
                              setDiscount(item.default_discount ?? 0);
                              setCreditLimit(item.credit_limit ?? 0);
                              setPaymentTerm(item.payment_term ?? 0);
                              setIsActive(item.is_active ?? true);
                              setOpenForm(true);
                            },
                          },
                          {
                            label: "Hapus",
                            icon: <Trash2 size={16} />,
                            danger: true,
                            onClick: () => {
                              setDeleteId(item.id);
                              setOpenModal(true);
                            },
                          },
                        ]}
                      />
                    )}

                    <div>
                      <div className="flex items-center text-sm text-gray-700">
                        <span className="font-semibold">
                          {item.name}
                        </span>
                      <span className="mx-3 opacity-40">|</span>
                        <span className="opacity-70">
                          {item.code}
                        </span>
                        <span className="mx-3 opacity-40">|</span>
                        <span className="opacity-60">
                          Diskon: {item.default_discount ?? 0}%
                        </span>
                        <span className="mx-3 opacity-40">|</span>
                        <span className="opacity-60">
                          Kredit: Rp {Number(item.credit_limit ?? 0).toLocaleString("id-ID")}
                        </span>
                        <span className="mx-3 opacity-40">|</span>
                        <span className="opacity-60">
                          Tempo: {item.payment_term ?? 0} Hari
                        </span>
                      </div>
                    </div>
                  </div>

                  <StatusPill active={item.is_active ?? true} />
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </GlassCard>

      {/* MODAL DELETE */}
      <BaseModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Konfirmasi Hapus"
      >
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