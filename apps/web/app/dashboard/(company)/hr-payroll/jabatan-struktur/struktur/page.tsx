//==============================================================================
// apps\web\app\dashboard\(company)\hr-payroll\jabatan-struktur\struktur\page.tsx
//==============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown"; 
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem"; 
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";

type Jabatan = { id: string; name: string };

type Posisi = {
  id: string;
  jabatan: Jabatan;
  unit_usaha?: string | null;
  parent_id?: string | null;
};

type FormState = {
  jabatan_id: string;
  unit_usaha_id: string;
};

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

const unwrap = (r: any) => r?.data ?? r;

/* ================= API ================= */

async function getJabatan(): Promise<Jabatan[]> {
  const r = await fetch(`${API}/company-hrd/jabatan`, {
    credentials: "include",
  });
  if (!r.ok) throw new Error("load jabatan gagal");
  return unwrap(await r.json()) || [];
}

async function getPosisi(): Promise<Posisi[]> {
  const r = await fetch(`${API}/company-hrd/struktur-posisi`, {
    credentials: "include",
  });
  if (!r.ok) return [];
  return unwrap(await r.json()) || [];
}

async function createPosisi(body: {
  jabatan_id: string;
  unit_usaha_id?: string;
}) {
  const r = await fetch(`${API}/company-hrd/struktur-posisi`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => null);
    throw new Error(err?.message || "create posisi gagal");
  }
  return unwrap(await r.json());
}

async function deletePosisi(id: string) {
  const r = await fetch(`${API}/company-hrd/struktur-posisi/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!r.ok) throw new Error("delete posisi gagal");
}

/* ================= PAGE ================= */

export default function StrukturDefaultPage() {
  const router = useRouter();

  const [jabatan, setJabatan] = useState<Jabatan[]>([]);
  const [posisi, setPosisi] = useState<Posisi[]>([]);
  const [company, setCompany] = useState<any>(null);

  const [open, setOpen] = useState(false);
  const [useUnit, setUseUnit] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");  

  const [form, setForm] = useState<FormState>({
    jabatan_id: "",
    unit_usaha_id: "",
  });

  const [unitUsahaOptions, setUnitUsahaOptions] = useState<
    { value: string; label: string }[]
  >([]);

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    getJabatan().then(setJabatan);
    getPosisi().then(setPosisi);
  }, []);

  useEffect(() => {
    const loadCompany = async () => {
      const res = await fetch(`${API}/core/company/me`, {
        credentials: "include",
      });
      const json = await res.json();
      setCompany(json.data);
    };

    loadCompany();
  }, []);

  /* ================= MAP UNIT USAHA ================= */

  useEffect(() => {
    if (!company?.units) return;

    const mapped = company.units.map((u: any) => ({
      value: u.unit_uuid,
      label: u.unit_name,
    }));

    setUnitUsahaOptions(mapped);
  }, [company]);

  const getUnitName = (id?: string | null) => {
    if (!id) return "-";
    const u = unitUsahaOptions.find((x) => x.value === id);
    return u?.label || "-";
  };

  /* ================= ACTION ================= */

  const submit = async () => {
    if (!form.jabatan_id) {
      alert("Pilih jabatan");
      return;
    }

    const payload = {
      jabatan_id: form.jabatan_id,
      unit_usaha_id: form.unit_usaha_id || undefined,
    };

    try {
      await createPosisi(payload);

      // 🔥 refresh data setelah sukses
      const fresh = await getPosisi();
      setPosisi(fresh);

      setOpen(false);
      setForm({ jabatan_id: "", unit_usaha_id: "" });

      alert("Posisi berhasil diajukan untuk approval.");
    } catch (e: any) {
      alert(e?.message || "Gagal menambahkan posisi");
    }
  };

  const remove = async () => {
    if (!deleteId || !passwordInput.trim()) return;

    try {
      const res = await fetch(
        `${API}/company-hrd/struktur-posisi/${deleteId}/delete`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ password: passwordInput }),
        }
      );

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Gagal menghapus posisi");
      }

      const fresh = await getPosisi();
      setPosisi(fresh);

      setOpenModal(false);
      setDeleteId(null);
      setPasswordInput("");

    } catch (e: any) {
      alert(e?.message || "Password salah");
    }
  };

  const groupedByUnit = posisi.reduce((acc: any, item) => {
    const key = item.unit_usaha || "PUSAT";

    if (!acc[key]) acc[key] = [];
    acc[key].push(item);

    return acc;
  }, {});
  
  /* ================= UI ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Struktur Default"
        subtitle="Mapping Jabatan ke Unit Usaha"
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
          <Plus size={18} />
          Tambah Posisi Struktur
        </h3>

        {/* KONDISI AWAL → TOMBOL SAJA */}
        {!open && (
          <ActionButton
            variant="primary"
            className="w-52 justify-center"
            onClick={() => setOpen(true)}
          >
            <Plus size={16} />
            Tambah Posisi
          </ActionButton>
        )}

        {/* SAAT FORM TERBUKA */}
        {open && (
          <>
            {/* ROW INPUT */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">

              {/* JABATAN */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                  Jabatan
                </label>

                <SelectDropdown
                  value={form.jabatan_id}
                  onChange={(val) =>
                    setForm({ ...form, jabatan_id: String(val) })
                  }
                  options={jabatan.map((j) => ({
                    value: j.id,
                    label: j.name,
                  }))}
                  placeholder="Pilih Jabatan"
                />
              </div>

<div className="flex flex-col gap-1">
  <label>Company</label>
  <div className="px-3 py-2 rounded-xl border bg-gray-100 dark:bg-slate-800">
    {company?.company_name}
  </div>
</div>

              {/* UNIT USAHA */}
              <div className="flex flex-col gap-1">
<CheckboxFilterItem
  label="Tempatkan di Unit Usaha"
  checked={useUnit}
  onChange={(val) => {
    setUseUnit(val);
    if (!val) {
      setForm({ ...form, unit_usaha_id: "" });
    }
  }}
/>

                <SelectDropdown
                  value={form.unit_usaha_id}
                  onChange={(val) =>
                    setForm({ ...form, unit_usaha_id: String(val) })
                  }
                  options={unitUsahaOptions}
                  placeholder="Pilih Unit Usaha"
                  disabled={!useUnit}
                />
              </div>
            </div>

            {/* ACTION BUTTON */}
            <div className="flex gap-2 mt-4">
              <ActionButton
                variant="secondary"
                className="w-40 justify-center"
                onClick={() => setOpen(false)}
              >
                Batal
              </ActionButton>

              <ActionButton
                variant="primary"
                className="w-40 justify-center"
                onClick={submit}
              >
                Simpan
              </ActionButton>
            </div>
          </>
        )}
      </GlassCard>
        {/* ================= LIST ================= */}
        <div className="space-y-3">
          {Object.entries(groupedByUnit).map(([unitId, items]: any) => (
            <GlassCard key={unitId} className="mb-6">
              {/* HEADER UNIT */}
              <div className="border-b pb-3 mb-4">
                <p className="text-lg font-bold">
                  {unitId === "PUSAT"
                    ? `${items[0]?.company_type} ${items[0]?.company_name}`
                    : unitId}
                </p>
              </div>

              {/* LIST JABATAN */}
              <div className="space-y-3">
                {items.map((p: any) => (
                  <div
                    key={p.id}
                    className="flex justify-between items-start border rounded-lg p-3"
                  >
                    <div>
                      <p className="font-semibold">{p.jabatan?.name}</p>
                      <p className="text-sm text-gray-500">
                        Level : {p.level_posisi}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setDeleteId(p.id);
                        setOpenModal(true);
                      }}
                      className="text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>
<BaseModal
  open={openModal}
  onClose={() => {
    setOpenModal(false);
    setDeleteId(null);
    setPasswordInput("");
  }}
  title="Konfirmasi Hapus Posisi Struktur"
>
  <div className="space-y-4">
    <p className="text-sm">
      Masukkan password <strong>owner</strong> untuk menghapus posisi ini.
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
          setDeleteId(null);
          setPasswordInput("");
        }}
      >
        Batal
      </ActionButton>

      <ActionButton
        variant="destructive"
        disabled={!passwordInput.trim()}
        onClick={remove}
      >
        Hapus Sekarang
      </ActionButton>
    </div>
  </div>
</BaseModal>
    </div>

  );
}