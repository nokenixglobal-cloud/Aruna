//=======================================================================================
// D:\aruna\apps\web\app\dashboard\company-profile\pt\struktur-organisasi\manage\page.tsx
//=======================================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Edit,
  Trash2,
  Briefcase,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";

/* ========================================================================= */
/* TYPES                                                                     */
/* ========================================================================= */

type Jabatan = {
  id: string;
  name: string;
  level: number;
  description?: string;
  is_active: boolean;

  // ✅ TAMBAHKAN
  approval_status?: "pending" | "approved" | "rejected" | null;
};

/* ========================================================================= */
/* API HELPER – COMPANY JABATAN                                              */
/* ========================================================================= */

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

function unwrap(res: any) {
  return res?.data ?? res;
}

async function apiGetJabatan(): Promise<Jabatan[]> {
  const res = await fetch(`${API_BASE}/company-hrd/jabatan`, {
    credentials: "include",
  });

  if (!res.ok) throw new Error("Gagal memuat jabatan");

  const json = unwrap(await res.json());
  return Array.isArray(json) ? json : [];
}

async function apiCreateJabatan(data: {
  name: string;
  level: number;
  description?: string;
}): Promise<Jabatan> {
  const res = await fetch(`${API_BASE}/company-hrd/jabatan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const e = await res.json();
    throw new Error(e.message || "Gagal menambah jabatan");
  }

  return unwrap(await res.json());
}

async function apiUpdateJabatan(
  id: string,
  data: {
    name: string;
    level: number;
    description?: string;
  }
): Promise<Jabatan> {
  const res = await fetch(`${API_BASE}/company-hrd/jabatan/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error("Gagal update jabatan");

  return unwrap(await res.json());
}

async function apiDeleteJabatan(id: string) {
  const res = await fetch(`${API_BASE}/company-hrd/jabatan/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) throw new Error("Gagal menghapus jabatan");
}

/* ========================================================================= */
/* PAGE                                                                      */
/* ========================================================================= */

export default function ManajemenJabatanPage() {
  const router = useRouter();

  const [data, setData] = useState<Jabatan[]>([]);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Jabatan | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Jabatan | null>(null);
  const [passwordInput, setPasswordInput] = useState("");  

  const [form, setForm] = useState({
    name: "",
    level: 1,
    description: "",
  });

  useEffect(() => {
    apiGetJabatan()
      .then(setData)
      .catch((e) => alert(e.message));
  }, []);

  const resetForm = () => {
    setForm({ name: "", level: 1, description: "" });
    setEditing(null);
    setOpenForm(false);
  };

  const submitForm = async () => {
    if (!form.name) return alert("Nama jabatan wajib diisi");

    try {
      if (editing) {
        const updated = await apiUpdateJabatan(editing.id, form);
        setData((p) => p.map((j) => (j.id === updated.id ? updated : j)));
      } else {
        const created = await apiCreateJabatan(form);
        setData((p) => [...p, created]);
      }
      resetForm();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const deleteJabatan = async () => {
    if (!deleteTarget || !passwordInput.trim()) return;

    try {
      await fetch(
        `${API_BASE}/company-hrd/jabatan/${deleteTarget.id}/delete`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ password: passwordInput }),
        }
      );

      setData((p) => p.filter((x) => x.id !== deleteTarget.id));
      setOpenModal(false);
      setDeleteTarget(null);
      setPasswordInput("");
    } catch (e: any) {
      alert("Password salah atau gagal hapus");
    }
  };

  const startEdit = (j: Jabatan) => {
    setEditing(j);
    setForm({
      name: j.name,
      level: j.level,
      description: j.description || "",
    });
    setOpenForm(true);
  };

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Manajemen Jabatan"
        subtitle="Kelola struktur jabatan perusahaan"
        className="mt-8"
        actions={
          <ActionButton 
            variant="secondary" 
            icon={ArrowLeft} 
            className="w-40 justify-center"
            onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      <GlassCard className="space-y-4">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Briefcase size={18} />
          Tambah Jabatan
        </h3>

        {/* KONDISI AWAL → TOMBOL SAJA */}
        {!openForm && (
          <ActionButton
            variant="primary"
            className="w-50 justify-center"
            onClick={() => setOpenForm(true)}
          >
            <Plus size={16} />
            Tambah Jabatan
          </ActionButton>
        )}

        {/* SAAT FORM TERBUKA */}
        {openForm && (
          <>
            {/* ROW INPUT */}
        {/* ROW INPUT */}
<div className="grid grid-cols-1 md:grid-cols-4 gap-4">

  {/* Nama Jabatan - 1 */}
  <div className="md:col-span-1 flex flex-col gap-1">
    <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
      Nama Jabatan
    </label>
    <input
      className="w-full px-3 py-2 rounded-xl border
                bg-white text-gray-900
                dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
      value={form.name}
      onChange={(e) =>
        setForm({ ...form, name: e.target.value })
      }
    />
  </div>

{/* Level - 1 */}
<div className="md:col-span-1 flex flex-col gap-1">
  <SelectDropdown
    label="Level"
    value={String(form.level)}
    onChange={(val) =>
      setForm({ ...form, level: Number(val) })
    }
    options={[
      { label: "Level 1", value: "1" },
      { label: "Level 2", value: "2" },
      { label: "Level 3", value: "3" },
      { label: "Level 4", value: "4" },
    ]}
  />
</div>

  {/* Deskripsi - 2 */}
  <div className="md:col-span-2 flex flex-col gap-1">
    <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
      Deskripsi (Opsional)
    </label>
    <input
      className="w-full px-3 py-2 rounded-xl border
                bg-white text-gray-900
                dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
      value={form.description}
      onChange={(e) =>
        setForm({ ...form, description: e.target.value })
      }
    />
  </div>

</div>

          {/* TOMBOL DI BAWAH */}
          <div className="flex gap-2 mt-4">
            <ActionButton
              variant="secondary"
              className="w-40 justify-center"
              onClick={resetForm}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="primary"
              className="w-40 justify-center"
              onClick={submitForm}
            >
              Simpan
            </ActionButton>
          </div>
        </>
      )}
      </GlassCard>

      <GlassCard
        className="
          dark:bg-slate-950
          dark:border-slate-800
        "
      >
        <h3 className="font-bold text-lg mb-3 text-gray-900 dark:text-slate-100">
          Daftar Jabatan
        </h3>

        {data.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Belum ada jabatan.
          </p>
        )}

        <div className="space-y-2">
          {data.map((j) => (
            <div
              key={j.id}
              className="flex justify-between items-center p-3 rounded-xl border
                         bg-white
                         dark:bg-slate-900 dark:border-slate-700"
            >
              <div>
                <p className="font-semibold text-gray-900 dark:text-slate-100">
                  Level {j.level} | {j.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {j.description || "-"}
                </p>
                  {/* STATUS APPROVAL */}
                  <p className="mt-1 text-xs font-medium">
                    {j.approval_status === "approved" && (
                      <span className="text-green-600">● Approved</span>
                    )}
                    {j.approval_status === "pending" && (
                      <span className="text-yellow-600">● Menunggu Approval</span>
                    )}
                    {j.approval_status === "rejected" && (
                      <span className="text-red-600">● Ditolak</span>
                    )}
                    {!j.approval_status && (
                      <span className="text-gray-400">● Belum Diajukan</span>
                    )}         
                </p>           
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => startEdit(j)}
                  className="text-blue-600 dark:text-blue-400"
                >
                  <Edit size={16} />
                </button>

                <button
                  onClick={() => {
                    setDeleteTarget(j);
                    setOpenModal(true);
                  }}
                  className="text-red-500 dark:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
<BaseModal
  open={openModal}
  onClose={() => {
    setOpenModal(false);
    setDeleteTarget(null);
    setPasswordInput("");
  }}
  title="Konfirmasi Hapus Jabatan"
>
  <div className="space-y-4">
    <p className="text-sm">
      Masukkan password <strong>owner</strong> untuk menghapus jabatan ini.
    </p>

    <TextInput
      type="password"
      label="Password Owner"
      placeholder="********"
      value={passwordInput}
      onChange={(val) => setPasswordInput(val as string)}
    />

    <div className="flex justify-end gap-2 pt-2">
      <ActionButton
        variant="outline"
        onClick={() => {
          setOpenModal(false);
          setDeleteTarget(null);
          setPasswordInput("");
        }}
      >
        Batal
      </ActionButton>

      <ActionButton
        variant="destructive"
        disabled={!passwordInput.trim()}
        onClick={deleteJabatan}
      >
        Hapus Sekarang
      </ActionButton>
    </div>
  </div>
</BaseModal>      
    </div>
  );
}
