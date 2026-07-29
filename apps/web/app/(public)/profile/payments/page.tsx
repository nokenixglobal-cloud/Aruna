//=========================================================
// D:\aruna\apps\web\app\(public)\profile\payments\page.tsx
//=========================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Plus, X, Power, Trash2, Landmark } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import GlassCard from "@/components/ui/cards/GlassCard";

type BankAccount = {
  id: string;
  provider: string;
  account_name: string;
  account_number: string;
  is_primary: boolean;
  is_active: boolean;
};

export default function PaymentsPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [openForm, setOpenForm] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bankName, setBankName] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");

  const [loading, setLoading] = useState(false);

  // ================= LOAD =================
  const loadAccounts = async () => {
    const res = await fetch("/api/user/payment-accounts", {
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) {
      setAccounts([]);
      return;
    }

    const json = await res.json();
    const rows = Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
      ? json.data
      : Array.isArray(json?.items)
      ? json.items
      : [];

    setAccounts(rows);
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  // ================= SELECT =================
  const selectAccount = (a: BankAccount) => {
    setSelectedId(a.id);
    setBankName(a.provider);
    setAccountName(a.account_name);
    setAccountNumber(a.account_number);
    setOpenForm(true);
  };

  // ================= SAVE =================
  const saveAccount = async () => {
    if (!bankName || !accountName || !accountNumber) {
      alert("Lengkapi data rekening");
      return;
    }

    setLoading(true);

    await fetch(
      selectedId
        ? `/api/user/payment-accounts/${selectedId}`
        : "/api/user/payment-accounts",
      {
        method: selectedId ? "PUT" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_type: "bank",
          provider: bankName,
          account_name: accountName,
          account_number: accountNumber,
        }),
      }
    );

    setLoading(false);
    resetForm();
    loadAccounts();
  };

  // ================= ACTIVATE / DEACTIVATE =================
  const toggleActive = async (a: BankAccount) => {
    await fetch(
      `/api/user/payment-accounts/${a.id}/${a.is_active ? "deactivate" : "activate"}`,
      { method: "PATCH", credentials: "include" }
    );
    loadAccounts();
  };

  // ================= DELETE =================
  const deletePermanent = async (id: string) => {
    if (!confirm("Hapus rekening ini PERMANEN?")) return;

    await fetch(`/api/user/payment-accounts/${id}/permanent`, {
      method: "DELETE",
      credentials: "include",
    });

    if (id === selectedId) resetForm();
    loadAccounts();
  };

  const resetForm = () => {
    setSelectedId(null);
    setBankName("");
    setAccountName("");
    setAccountNumber("");
    setOpenForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="-mt-4 flex items-center justify-between">
        <PageHeader
          title="Pembayaran & Rekening"
          subtitle="Kelola rekening pencairan dan metode pembayaran Anda"
          className="!mb-0"
        />
        <QuickAction
          icon={ArrowLeft}
          label="Kembali"
          onClick={() => router.push("/profile/alamat-pembayaran")}
        />
      </div>

      {/* ================= LIST REKENING ================= */}
      <div className="space-y-4">
        {accounts.length === 0 && (
          <GlassCard className="p-8 text-center text-sm opacity-50">
            Belum ada rekening terdaftar
          </GlassCard>
        )}

        {accounts.map((a) => (
          <GlassCard
            key={a.id}
            onClick={() => selectAccount(a)}
            className={`p-5 cursor-pointer transition-all hover:scale-[1.01] ${
              a.is_active ? "" : "opacity-60"
            }`}
          >
            <div className="flex justify-between items-start">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                  <Landmark size={22} />
                </div>

                <div>
                  <div className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                    {a.provider}

                    {a.is_primary && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                        Utama
                      </span>
                    )}

                    {!a.is_active && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">
                        Nonaktif
                      </span>
                    )}
                  </div>

                  <div className="text-sm mt-1 text-gray-600 dark:text-gray-400">
                    {a.account_name}
                  </div>

                  <div className="text-xs opacity-50 mt-1 tracking-widest">
                    •••• •••• •••• {a.account_number.slice(-4)}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleActive(a);
                  }}
                  className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-white/10 transition"
                  title={a.is_active ? "Nonaktifkan" : "Aktifkan"}
                >
                  <Power size={16} />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deletePermanent(a.id);
                  }}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
                  title="Hapus Permanen"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* ================= ADD BUTTON ================= */}
      {!openForm && (
        <div className="flex justify-center pt-4">
          <ActionButton variant="outline" icon={Plus} onClick={() => setOpenForm(true)}>
            Tambah Rekening Baru
          </ActionButton>
        </div>
      )}

      {/* ================= FORM ================= */}
      {openForm && (
        <GlassCard className="p-6 space-y-5">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-lg">
              {selectedId ? "Edit Rekening" : "Tambah Rekening Baru"}
            </h3>
            <button onClick={resetForm} className="opacity-60 hover:opacity-100">
              <X size={18} />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <TextInput label="Nama Bank" value={bankName} onChange={(v) => setBankName(String(v))} />
            <TextInput label="Nama Pemilik Rekening" value={accountName} onChange={(v) => setAccountName(String(v))} />
          </div>

          <TextInput label="Nomor Rekening" value={accountNumber} onChange={(v) => setAccountNumber(String(v))} />

          <div className="flex justify-end gap-2 pt-4 border-t border-neutral-200 dark:border-neutral-800">
            <ActionButton variant="outline" onClick={resetForm}>
              Batal
            </ActionButton>
            <ActionButton variant="primary" onClick={saveAccount} loading={loading}>
              Simpan Rekening
            </ActionButton>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
