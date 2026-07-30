//=============================================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\limit-approval\page.tsx
//=============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, LucideMailMinus } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import BaseModal from "@/components/modals/BaseModal";

import axios from "@/lib/axios";

/* ================= TYPE ================= */
type LimitApproval = {
  id: string;
  nominal: number;
  keterangan?: string;
  is_active: boolean;
};

type ActionTarget = {
  id: string;
  action: "toggle" | "delete";
  nextStatus?: boolean;
};

export default function LimitApprovalPage() {
  const router = useRouter();

  const [openForm, setOpenForm] = useState(false);

  const [nominal, setNominal] = useState(0);
  const [nominalDisplay, setNominalDisplay] = useState("");
  const [keterangan, setKeterangan] = useState("");

  const [listLimit, setListLimit] = useState<LimitApproval[]>([]);
  const [loading, setLoading] = useState(false);

  // ==== MODAL STATE ====
  const [openModal, setOpenModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [targetAction, setTargetAction] = useState<ActionTarget | null>(null);

  // ================= FETCH =================
  const fetchLimit = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "/company/accounting/limit-approval"
      );
      setListLimit(
        Array.isArray(res.data)
          ? res.data.map((r: any) => ({
              ...r,
              is_active: Boolean(r.is_active),
            }))
          : []
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLimit();
  }, []);

  // ================= CREATE =================
  const handleSimpan = async () => {
    if (!nominal || nominal <= 0) return;

    await axios.post("/company/accounting/limit-approval", {
      nominal,
      keterangan,
    });

    setNominal(0);
    setNominalDisplay("");
    setKeterangan("");
    setOpenForm(false);
    fetchLimit();
  };

  // ================= EXECUTE ACTION =================
  const handleConfirmAction = async () => {
    if (!targetAction) return;

    const { id, action, nextStatus } = targetAction;

    try {
      if (action === "delete") {
        await axios.delete(
          `/company/accounting/limit-approval/${id}`,
          {
            headers: {
              Authorization: `Tenant ${passwordInput}`,
            },
          }
        );
      } else {
        await axios.put(
          `/company/accounting/limit-approval/${id}`,
          { is_active: nextStatus },
          {
            headers: {
              Authorization: `Tenant ${passwordInput}`,
            },
          }
        );
      }

    fetchLimit(); // refresh data
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        "Password yang Anda masukkan tidak sesuai. Silakan coba lagi.";

      alert(message); // ganti toast kalau ada
    } finally {
      setPasswordInput("");
      setTargetAction(null);
      setOpenModal(false);
    }
  };

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Limit Approval Nominal"
        subtitle="Atur batas minimal nominal yang membutuhkan approval"
        icon={<LucideMailMinus size={24} />}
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
          variant="primary"
          className="min-w-[220px]"
          onClick={() => setOpenForm(true)}
        >
          + Limit Approval
        </ActionButton>
      )}

      {openForm && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 bg-white dark:bg-black/20">
          <div className="grid md:grid-cols-2 gap-4">
            <TextInput
              label="Nominal"
              prefix="Rp"
              value={nominalDisplay}
              onChange={(val) => {
                const str = String(val);
                const raw = str.replace(/\D/g, "");

                if (!raw) {
                  setNominal(0);
                  setNominalDisplay("");
                  return;
                }

                const num = Number(raw);
                setNominal(num);
                setNominalDisplay(num.toLocaleString("id-ID"));
              }}
            />
            <TextAreaInput
              label="Keterangan (opsional)"
              value={keterangan}
              onChange={(v) => setKeterangan(String(v))}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <ActionButton
              variant="outline"
              onClick={() => setOpenForm(false)}
            >
              Tutup
            </ActionButton>
            <ActionButton variant="primary" onClick={handleSimpan}>
              Simpan Limit
            </ActionButton>
          </div>
        </div>
      )}

      {/* ================= LIST ================= */}
      <div className="space-y-4">
        {listLimit.map((row, index) => (
          <div
            key={row.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-black/20"
          >
            <div className="flex justify-between items-center p-4">
              <div className="flex items-center gap-3">
                <span className="opacity-50 text-sm">
                  {String(index + 1).padStart(2, "0")}.
                </span>

                <RowActionMenu
                  isActive={row.is_active}
                  onToggle={() => {
                    setTargetAction({
                      id: row.id,
                      action: "toggle",
                      nextStatus: !row.is_active,
                    });
                    setOpenModal(true);
                  }}

                  onDelete={() => {
                    setTargetAction({
                      id: row.id,
                      action: "delete",
                    });
                    setOpenModal(true);
                  }}
                />

                <span
                  className={`font-semibold ${
                    row.is_active
                      ? "text-emerald-600"
                      : "text-gray-400 line-through"
                  }`}
                >
                  Rp {new Intl.NumberFormat("id-ID").format(row.nominal)}
                </span>

                <StatusPill active={row.is_active} />
              </div>

              {row.keterangan && (
                <span className="text-sm opacity-60">
                  {row.keterangan}
                </span>
              )}
            </div>
          </div>
        ))}

        {!loading && listLimit.length === 0 && (
          <div className="text-center opacity-50 py-10">
            Belum ada limit approval
          </div>
        )}
      </div>

      {/* ================= MODAL ================= */}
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
              variant="outline"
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
