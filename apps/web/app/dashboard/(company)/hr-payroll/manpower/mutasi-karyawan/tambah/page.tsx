//=====================================================================================
// D:\aruna\apps\web\app\dashboard\hr-payroll\manpower\mutasi-karyawan\tambah\page.tsx
//=====================================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Shuffle } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

/* ================= API ================= */
const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

const unwrap = (r: any) => r?.data ?? r;

/* ================= TYPES ================= */
type ManPower = {
  id: string;
  nama: string;

  jabatan_name?: string;
  penempatan_name?: string;

  tanggal_lahir?: string;
  pendidikan?: string;
  keahlian?: string;
  no_hp?: string;
  email?: string;
};

type Jabatan = {
  id: string;
  name: string;
};

type Company = {
  company_name: string;
  units?: {
    unit_uuid: string;
    unit_name: string;
  }[];
};

/* ================= PAGE ================= */
export default function TambahMutasiPage() {
  const router = useRouter();

  const [manpower, setManpower] = useState<ManPower[]>([]);
  const [jabatan, setJabatan] = useState<Jabatan[]>([]);
  const [company, setCompany] = useState<Company | null>(null);

  const [useUnit, setUseUnit] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    manpower_id: "",
    jabatan_id: "",
    unit_usaha_id: "",
    alasan: "",
  });

  const update = (key: string, val: any) =>
    setForm((f) => ({ ...f, [key]: val }));

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    fetch(`${API}/company-hrd/manpower`, { credentials: "include" })
      .then((r) => r.json())
      .then((r) => setManpower(unwrap(r) || []));

    fetch(`${API}/company-hrd/jabatan`, { credentials: "include" })
      .then((r) => r.json())
      .then((r) => setJabatan(unwrap(r) || []));

    fetch(`${API}/core/company/me`, { credentials: "include" })
      .then((r) => r.json())
      .then((r) => setCompany(unwrap(r)));
  }, []);

  const unitOptions =
    company?.units?.map((u) => ({
      value: u.unit_uuid,
      label: u.unit_name,
    })) || [];

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (!form.manpower_id || !form.jabatan_id)
      return alert("Lengkapi data mutasi");

    try {
      setLoading(true);

      const payload = {
        manpower_id: form.manpower_id,
        jabatan_id: form.jabatan_id,
        unit_usaha_id: useUnit ? form.unit_usaha_id : undefined,
        alasan: form.alasan,
      };

      const res = await fetch(`${API}/company-hrd/mutasi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        alert(json?.message || "Gagal mengajukan mutasi");
        return;
      }

      alert("Mutasi berhasil diajukan dan menunggu approval");
      router.push("/dashboard/hr-payroll/manpower");
    } catch {
      alert("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

	const selectedManpower = manpower.find(
		(m) => m.id === form.manpower_id
	);

return (
  <div className="px-4 pb-24 space-y-6">
    <PageHeader
      title="Mutasi Karyawan"
      subtitle="Ajukan perpindahan jabatan atau unit kerja"
      icon={<Shuffle size={18} />}
      gradient
      actions={
        <ActionButton
          variant="outline"
          icon={ArrowLeft}
          onClick={() => router.back()}
        >
          Kembali
        </ActionButton>
      }
    />

    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">

      {/* ================= LEFT (60%) ================= */}
      <div className="md:col-span-3">
        <GlassCard className="space-y-6">

					<SelectDropdown
						label="Pilih Karyawan"
						value={form.manpower_id}
						onChange={(v) => update("manpower_id", v)}
						options={[
							{ value: "", label: "Pilih Karyawan" }, // ✅ opsi kosong
							...manpower.map((m) => ({
								value: m.id,
								label: `${m.nama} (${m.jabatan_name || "-"} - ${
									m.penempatan_name || "Pusat"
								})`,
							})),
						]}
					/>

          {/* DETAIL KARYAWAN */}
          {selectedManpower && (
            <div className="border rounded-2xl p-5 bg-gray-50 dark:bg-slate-900 space-y-4">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">

                <div>
                  <p className="text-gray-500">Nama</p>
                  <p className="font-semibold">{selectedManpower.nama}</p>
                </div>

                <div>
                  <p className="text-gray-500">Jabatan Saat Ini</p>
                  <p className="font-semibold">
                    {selectedManpower.jabatan_name || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Penempatan</p>
                  <p className="font-semibold">
                    {selectedManpower.penempatan_name || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Tanggal Lahir</p>
                  <p className="font-semibold">
                    {selectedManpower.tanggal_lahir
                      ? new Date(
                          selectedManpower.tanggal_lahir
                        ).toLocaleDateString("id-ID")
                      : "-"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Pendidikan</p>
                  <p className="font-semibold">
                    {selectedManpower.pendidikan || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Keahlian</p>
                  <p className="font-semibold">
                    {selectedManpower.keahlian || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">No HP</p>
                  <p className="font-semibold">
                    {selectedManpower.no_hp || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Email</p>
                  <p className="font-semibold">
                    {selectedManpower.email || "-"}
                  </p>
                </div>

              </div>
            </div>
          )}
        </GlassCard>
      </div>

      {/* ================= RIGHT (40%) ================= */}
      <div className="md:col-span-2">
        <GlassCard className="space-y-5">

					<SelectDropdown
						label="Jabatan Baru"
						value={form.jabatan_id}
						onChange={(v) => update("jabatan_id", v)}
						options={[
							{ value: "", label: "Pilih Jabatan" },
							...jabatan
								.filter((j: any) => j.is_active === true)
								.map((j) => ({
									value: j.id,
									label: j.name,
								})),
						]}
					/>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
              Company
            </label>
            <div className="px-3 py-2 rounded-xl border bg-gray-100 dark:bg-slate-800">
              {company?.company_name}
            </div>
          </div>

          <CheckboxFilterItem
            label="Tempatkan di Unit Usaha"
            checked={useUnit}
            onChange={(val) => {
              setUseUnit(val);
              if (!val) update("unit_usaha_id", "");
            }}
          />

          <SelectDropdown
            label="Pilih Unit Usaha"
            value={form.unit_usaha_id}
            onChange={(v) => update("unit_usaha_id", v)}
            options={unitOptions}
            placeholder="Pilih Unit Usaha"
            disabled={!useUnit}
          />

          <TextInput
            label="Alasan Mutasi"
            value={form.alasan}
            onChange={(v) => update("alasan", v)}
          />

          <div className="flex justify-end pt-4">
            <ActionButton
              variant="primary"
              className="w-40 justify-center"
              disabled={loading}
              onClick={handleSubmit}
            >
              {loading ? "Mengajukan..." : "Ajukan Mutasi"}
            </ActionButton>
          </div>
        </GlassCard>
      </div>
    </div>
  </div>
);
}