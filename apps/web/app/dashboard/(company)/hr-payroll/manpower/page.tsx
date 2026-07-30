//==============================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\page.tsx
//==============================================================

"use client";

import { useEffect, useState } from "react";
import { Users, UserPlus, Edit, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

import BaseModal from "@/components/modals/BaseModal";
import PageHeader from "@/components/ui/common/PageHeader";
import TextInput from "@/components/ui/forms/TextInput";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

/* ================= TYPES ================= */
type ManPower = {
  id: string;
  nama: string;
  email?: string;
  status: "pending" | "approved" | "rejected";
  jabatan_id?: string;
  jabatan_name?: string;
  penempatan_name?: string;

  has_pending_mutasi?: boolean; 
};

/* ================= API ================= */
const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const unwrap = (r: any) => r?.data ?? r;

async function getManPower(): Promise<ManPower[]> {
  const r = await fetch(`${API}/company-hrd/manpower`, {
    credentials: "include",
  });
  if (!r.ok) return [];
  return unwrap(await r.json()) || [];
}

async function deleteManPower(id: string, password: string) {
  const r = await fetch(`${API}/company-hrd/manpower/${id}/delete`, {
    method: "POST", // ⬅️ samakan dengan akun kas
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      password,
    }),
  });

  if (!r.ok) return false;
  return true;
}

/* ================= PAGE ================= */
export default function ManPowerPage() {
  const router = useRouter();
  const [data, setData] = useState<ManPower[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");  

  useEffect(() => {
    getManPower().then(setData);
  }, []);

  const handleDelete = async () => {
    if (!deleteId || !passwordInput.trim()) return;

    const ok = await deleteManPower(deleteId, passwordInput);
    if (!ok) return;

    setData((prev) => prev.filter((item) => item.id !== deleteId));

    setPasswordInput("");
    setDeleteId(null);
    setOpenModal(false);
  };

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Man Power"
        subtitle="Daftar karyawan perusahaan"
        className="mt-8"
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant="primary"
              icon={UserPlus}
              onClick={() =>
                router.push(
                  "/dashboard/hr-payroll/manpower/rekrutmen-karyawan/tambah"
                )
              }
            >
              Tambah Karyawan
            </ActionButton>

            <ActionButton
              variant="secondary"
              icon={Edit}
              onClick={() =>
                router.push(
                  "/dashboard/hr-payroll/manpower/mutasi-karyawan/tambah"
                )
              }
            >
              Mutasi Karyawan
            </ActionButton>
          </div>
        }
      />

      <GlassCard className="space-y-4">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Users size={18} />
          Daftar Karyawan
        </h3>

        {data.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Belum ada data karyawan.
          </p>
        )}

        {data.length > 0 && (
          <div className="space-y-2">
            {/* HEADER */}
            <div
              className="grid grid-cols-[60px_1fr_1fr_1fr_120px_140px]
                         px-3 py-2 rounded-xl
                         text-xs font-semibold
                         text-gray-500 dark:text-slate-400
                         bg-gray-50 dark:bg-slate-800/60"
            >
              <div>No</div>
              <div>Nama Karyawan</div>
              <div>Jabatan</div>
              <div>Penempatan</div> {/* ✅ tambahan */}
              <div>Status</div>
              <div className="text-right">Aksi</div>
            </div>

            {/* ROWS */}
            {data.map((k, i) => (
              <div
                key={k.id}
                className="grid grid-cols-[60px_1fr_1fr_1fr_120px_140px]
                           items-center
                           px-3 py-3 rounded-xl
                           border
                           bg-white dark:bg-slate-900
                           border-gray-200 dark:border-slate-700
                           hover:bg-gray-50 dark:hover:bg-slate-800/60
                           transition"
              >
                {/* NO */}
                <div className="text-sm text-gray-500">
                  {i + 1}
                </div>

                  {/* NAMA */}
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900 dark:text-slate-100">
                        {k.nama}
                      </p>

                      {k.has_pending_mutasi && (
                        <span className="px-2 py-0.5 text-[10px] rounded-full bg-blue-100 text-blue-700">
                          Mutasi Pending
                        </span>
                      )}
                    </div>

                    {k.email && (
                      <p className="text-xs text-gray-500">{k.email}</p>
                    )}
                  </div>

                {/* JABATAN */}
                <div className="text-sm text-gray-600 dark:text-slate-400">
                  {k.jabatan_name || "Belum ditempatkan"}
                </div>

                {/* PENEMPATAN */}
                <div className="text-sm text-gray-600 dark:text-slate-400">
                  {k.penempatan_name || "Kantor Pusat"}
                </div>

                {/* STATUS */}
                <div className="text-sm">
                  {k.status === "pending" && (
                    <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-700">
                      Pending
                    </span>
                  )}
                  {k.status === "approved" && (
                    <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
                      Approved
                    </span>
                  )}
                  {k.status === "rejected" && (
                    <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-700">
                      Rejected
                    </span>
                  )}
                </div>

                {/* AKSI */}
                <div className="flex justify-end gap-2">
                  <ActionButton
                    variant="secondary"
                    size = "xs"                    
                    onClick={() =>
                      router.push(
                        `/dashboard/hr-payroll/manpower/rekrutmen-karyawan/${k.id}`
                      )
                    }
                  >
                    Detail
                  </ActionButton>

                  <ActionButton
                    variant="outline"
                    size = "xs"
                    icon={Edit}
                    onClick={() =>
                      router.push(
                        `/dashboard/hr-payroll/manpower/rekrutmen-karyawan/edit/${k.id}`
                      )
                    }
                  />

                  <ActionButton
                    variant="danger"
                    size = "xs"                    
                    icon={Trash2}
                    onClick={() => {
                      setDeleteId(k.id);
                      setOpenModal(true);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
<BaseModal
  open={openModal}
  onClose={() => {
    setOpenModal(false);
    setDeleteId(null);
    setPasswordInput("");
  }}
  title="Konfirmasi Hapus Karyawan"
>
  <div className="space-y-4">
    <p className="text-sm">
      Masukkan password <strong>owner</strong> untuk menghapus karyawan ini.
    </p>

    <TextInput
      type="password"
      label="Password Owner"
      placeholder="********"
      value={passwordInput}
      onChange={(value) => setPasswordInput(value as string)}
    />

    <div className="flex justify-end gap-2 pt-2">
      <ActionButton
        variant="outline"
        onClick={() => {
          setOpenModal(false);
          setDeleteId(null);
          setPasswordInput("");
        }}
      >
        Batal
      </ActionButton>

      <ActionButton
        variant="destructive"
        disabled={!passwordInput.trim()}
        onClick={handleDelete}
      >
        Hapus Sekarang
      </ActionButton>
    </div>
  </div>
</BaseModal>      
    </div>
  );
}