//================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\edit\page.tsx
//================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Save,
  AlertTriangle,
  Wallet,
  Layers,
  FileText,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import BaseModal from "@/components/modals/BaseModal";
import axios from "@/lib/axios";

/* ================= TYPES ================= */
type RevisiAnggaranForm = {
  id: string;
  expense_category_name: string;
  expense_type_name?: string;
  previous_amount: number;
  revised_amount: number;
  note?: string;
};

/* ================= PAGE ================= */
export default function RevisiAnggaranPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const budgetId = searchParams.get("budget");
  const itemId = searchParams.get("item");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<RevisiAnggaranForm | null>(null);
  const [revisiDisplay, setRevisiDisplay] = useState("");

  // ===== PASSWORD MODAL STATE =====
  const [openModal, setOpenModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  /* ================= FETCH ================= */
  useEffect(() => {
    if (!budgetId || !itemId) return;

    (async () => {
      try {
        const res = await axios.get(
          `/company/accounting/budgets/${budgetId}`
        );

        const found =
          res.data?.items?.find((i: any) => i.id === itemId) ?? null;

        if (found) {
          const amount = Number(found.budget_amount ?? 0);

          setForm({
            id: found.id,
            expense_category_name: found.expense_category_name,
            expense_type_name: found.expense_type_name ?? "",
            previous_amount: amount,
            revised_amount: amount,
            note: "",
          });

          setRevisiDisplay(amount.toLocaleString("id-ID"));
        }
      } catch (e) {
        console.error("FETCH REVISI ERROR", e);
      } finally {
        setLoading(false);
      }
    })();
  }, [budgetId, itemId]);

  /* ================= HANDLER ================= */
  const updateForm = (key: keyof RevisiAnggaranForm, val: any) => {
    if (!form) return;
    setForm({ ...form, [key]: val });
  };

  // === KLIK SIMPAN (BUKA MODAL) ===
  const handleSubmit = () => {
    if (!form || !budgetId) return;

    if (
      form.revised_amount === form.previous_amount &&
      !form.note &&
      !form.expense_type_name
    ) {
      alert("Tidak ada perubahan untuk disimpan");
      return;
    }

    setOpenModal(true);
  };

  // === SIMPAN SEBENARNYA ===
  const handleConfirmSave = async () => {
    if (!form || !budgetId || !passwordInput.trim()) return;

    setSaving(true);
    try {
      await axios.put(
        `/company/accounting/budget-items/${form.id}`,
        {
          expense_type_name: form.expense_type_name,
          budget_amount: form.revised_amount,
          note: form.note,
        },
        {
          headers: {
            Authorization: `Tenant ${passwordInput.trim()}`,
          },
        }
      );

      alert("Revisi anggaran berhasil disimpan");
      router.back();
    } catch (e) {
      console.error("SAVE REVISI ERROR", e);
      alert("Gagal menyimpan revisi anggaran");
    } finally {
      setSaving(false);
      setPasswordInput("");
      setShowPassword(false);
      setOpenModal(false);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="w-full px-4 pb-24 space-y-6">
      <PageHeader
        title="Revisi Anggaran"
        subtitle="Penyesuaian nilai anggaran dengan keterangan"
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={() => router.back()}
            >
              Kembali
            </ActionButton>
            <ActionButton
              variant="primary"
              icon={Save}
              loading={saving}
              disabled={
                !form ||
                (
                  form.revised_amount === form.previous_amount &&
                  !form.note
                )
              }
              onClick={handleSubmit}
            >
              Simpan Revisi
            </ActionButton>
          </div>
        }
      />

      {loading && (
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Memuat data…
        </p>
      )}

      {!loading && form && (
        <GlassCard className="space-y-6">
          {/* ===== INFORMASI DASAR ===== */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput
              label="Kategori Anggaran"
              iconLeft={<Layers className="h-4 w-4" />}
              value={form.expense_category_name}
              disabled
            />

            <TextInput
              label="Jenis Anggaran"
              iconLeft={<AlertTriangle className="h-4 w-4" />}
              value={form.expense_type_name}
              onChange={(val) =>
                updateForm("expense_type_name", String(val))
              }
            />
          </div>

          {/* ===== NILAI ===== */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput
              label="Nilai Anggaran Sebelumnya"
              iconLeft={<Wallet className="h-4 w-4" />}
              value={form.previous_amount.toLocaleString("id-ID")}
              disabled
            />

            <TextInput
              label="Nilai Anggaran Revisi"
              iconLeft={<Wallet className="h-4 w-4" />}
              type="text"
              value={revisiDisplay}
              onChange={(val) => {
                const raw = String(val).replace(/[^0-9]/g, "");

                if (raw === "") {
                  setRevisiDisplay("");
                  return;
                }

                const num = Number(raw);
                setRevisiDisplay(num.toLocaleString("id-ID"));
                updateForm("revised_amount", num);
              }}
              onBlur={() => {
                if (revisiDisplay === "") {
                  setRevisiDisplay(
                    form.previous_amount.toLocaleString("id-ID")
                  );
                  updateForm(
                    "revised_amount",
                    form.previous_amount
                  );
                }
              }}
              placeholder="Masukkan nilai revisi"
            />
          </div>

          {/* ===== KETERANGAN ===== */}
          <TextAreaInput
            label="Keterangan Revisi"
            iconLeft={<FileText className="h-4 w-4" />}
            value={form.note}
            onChange={(val: string) =>
              updateForm("note", val)
            }
            placeholder="Jelaskan alasan atau dasar revisi anggaran"
          />
        </GlassCard>
      )}

      {/* ================= MODAL PASSWORD ================= */}
      <BaseModal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setPasswordInput("");
          setShowPassword(false);
        }}
        title="Konfirmasi Revisi Anggaran"
      >
        <div className="space-y-4">
          <p className="text-sm">
            Masukkan password <strong>owner</strong> untuk menyimpan revisi anggaran.
          </p>

          <div className="relative">
            <TextInput
              type={showPassword ? "text" : "password"}
              label="Password Owner"
              placeholder="********"
              value={passwordInput}
              onChange={(val) => setPasswordInput(val as string)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <ActionButton
              variant="outline"
              onClick={() => {
                setOpenModal(false);
                setPasswordInput("");
                setShowPassword(false);
              }}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="primary"
              disabled={!passwordInput.trim()}
              loading={saving}
              onClick={handleConfirmSave}
            >
              Konfirmasi & Simpan
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
