//================================================================
// apps\web\app\dashboard\anggota-shu\pengaturan\approval\page.tsx
//================================================================

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  ArrowLeft,
  Save,
  Users,
  Wallet,
  CheckCircle2,
  Layers,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import TextInput from "@/components/ui/forms/TextInput";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

export default function PengaturanApprovalPage() {
  const router = useRouter();

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const [companyId, setCompanyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedConfig, setSavedConfig] = useState<typeof config | null>(null);
  const [configUpdatedAt, setConfigUpdatedAt] = useState<string | null>(null);

  const [config, setConfig] = useState({
    anggotaMasukApproval: true,
    anggotaKeluarApproval: true,
    perubahanStatusApproval: true,

    mutasiApprovalLevel: 2,
    mutasiWorkflowMode: "SEQ",

    setoranManualApproval: true,
    editSaldoManual: false,
    penarikanLimit: 5000000,

    simpananApprovalLevel: 2,
    simpananWorkflowMode: "SEQ",

    kunciShuApproval: true,
    tutupTahunApproval: true,

    shuApprovalLevel: 2,
    shuWorkflowMode: "SEQ",
  });

  // ================= LOAD PROFILE =================
	useEffect(() => {
		const loadProfile = async () => {
			try {
				const res = await fetch(`${API}/auth/user/me`, {
					cache: "no-store",
					credentials: "include",
				});

				if (!res.ok) {
					setLoading(false);
					return;
				}

				const profile = await res.json();

				const id =
					profile?.user?.company?.id ??
					profile?.user?.company_id ??
					null;

          setCompanyId(id);
				setLoading(false);
			} catch (err) {
				console.error("PROFILE ERROR", err);
				setLoading(false);
			}
		};

		loadProfile();
	}, []);

  // ================= LOAD CONFIG =================
  useEffect(() => {
    if (!companyId) return;

    const loadConfig = async () => {
      try {
        const res = await fetch(
          `${API}/company/${companyId}/approval-config`,
          {
            cache: "no-store",
            credentials: "include",
          }
        );

        if (!res.ok) return;

        const data = await res.json();

        setConfigUpdatedAt(data?.updatedAt ?? null);
        setConfig({
          ...data,
          penarikanLimit: Number(data?.penarikanLimit ?? 0),
          koperasiApprovalLevel: Number(data?.koperasiApprovalLevel ?? 2),
          koperasiWorkflowMode: data?.koperasiWorkflowMode ?? "SEQ",
        });
      } catch (err) {
        console.error("Gagal load approval config", err);
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, [companyId]);

  const handleChange = (key: string, value: any) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  // ================= SAVE =================
	const handleSave = async () => {
		if (!companyId) return;

		// 🔥 hanya kirim field editable
  const payload = {
    anggotaMasukApproval: config.anggotaMasukApproval,
    anggotaKeluarApproval: config.anggotaKeluarApproval,
    perubahanStatusApproval: config.perubahanStatusApproval,

    mutasiApprovalLevel: config.mutasiApprovalLevel,
    mutasiWorkflowMode: config.mutasiWorkflowMode,

    setoranManualApproval: config.setoranManualApproval,
    editSaldoManual: config.editSaldoManual,
    penarikanLimit: Number(config.penarikanLimit || 0),

    simpananApprovalLevel: config.simpananApprovalLevel,
    simpananWorkflowMode: config.simpananWorkflowMode,

    kunciShuApproval: config.kunciShuApproval,
    tutupTahunApproval: config.tutupTahunApproval,

    shuApprovalLevel: config.shuApprovalLevel,
    shuWorkflowMode: config.shuWorkflowMode,
  };


		try {
			const res = await fetch(
				`${API}/company/${companyId}/approval-config`,
				{
					method: "PUT",
					headers: { "Content-Type": "application/json" },
					credentials: "include",
					body: JSON.stringify(payload),
				}
			);

			const result = await res.text();

			if (!res.ok) {
				console.error("Gagal simpan config:", result);
				alert("ERROR:\n" + result);
				return;
			}

    alert("Konfigurasi approval berhasil disimpan");
    setConfigUpdatedAt(new Date().toISOString());
    router.replace("/dashboard/anggota-shu/pengaturan");
		} catch (err) {
			console.error("FETCH ERROR:", err);
		}
	};

  const StatusItem = ({
    label,
    active,
  }: {
    label: string;
    active: boolean;
  }) => (
    <div className="flex items-center gap-2 text-sm">
      <CheckCircle2
        size={16}
        className={
          active
            ? "text-emerald-500"
            : "text-gray-400 dark:text-gray-600"
        }
      />
      <span
        className={
          active
            ? "text-emerald-700 dark:text-emerald-400"
            : "text-gray-500 dark:text-gray-400"
        }
      >
        {label}
      </span>
    </div>
  );

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Control Center Approval"
        subtitle="Pusat kendali alur persetujuan & pengamanan keputusan koperasi"
        icon={<ShieldCheck size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={() => router.push("/dashboard/anggota-shu/pengaturan")}
          >
            Kembali
          </ActionButton>
        }
      />
{/* ================= RINGKASAN APPROVAL ================= */}
<GlassCard className="p-8">
  {/* Header */}
  <div className="flex items-center justify-between mb-8">
    {/* Left */}
    <div className="flex items-center gap-4">
      <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        <ShieldCheck size={22} />
      </div>
      <div>
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">
          Ringkasan Konfigurasi Approval
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monitoring struktur workflow & aktivasi persetujuan sistem
        </p>
      </div>
    </div>

    {/* Right: Timestamp */}
    <div className="text-right">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Terakhir diperbarui
      </p>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {configUpdatedAt
          ? new Date(configUpdatedAt).toLocaleString("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
            })
          : "-"}
      </p>
    </div>
  </div>

  {/* GRID */}
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">

    {/* ================= MUTASI ================= */}
    <div
      className="
        group relative
        rounded-2xl
        border border-slate-200 dark:border-slate-700
        bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl
        p-6 flex flex-col
        transition-shadow duration-300
        hover:shadow-lg
      "
    >

      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white text-base">
          Mutasi Anggota
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium">
          Approval
        </span>
      </div>

      <div className="space-y-4 flex-grow">

        <TotalsSection
          items={[
            {
              label: "Workflow",
              value:
                config.mutasiWorkflowMode === "SEQ"
                  ? "Sequential"
                  : "Parallel",
            },
            {
              label: "Level",
              value: `Level ${config.mutasiApprovalLevel}`,
            },
          ]}
        />

        <div className="border-t border-slate-200 dark:border-slate-700 my-4" />

        <div className="space-y-3">
          <StatusItem label="Anggota Masuk" active={config.anggotaMasukApproval} />
          <StatusItem label="Anggota Keluar" active={config.anggotaKeluarApproval} />
          <StatusItem label="Perubahan Status" active={config.perubahanStatusApproval} />
        </div>
      </div>
    </div>

    {/* ================= SIMPANAN ================= */}
    <div
      className="
        group relative
        rounded-2xl
        border border-slate-200 dark:border-slate-700
        bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl
        p-6 flex flex-col
        transition-shadow duration-300
        hover:shadow-lg
      "
    >
      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white text-base">
          Transaksi Simpanan
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-medium">
          Finansial
        </span>
      </div>

      <div className="space-y-4 flex-grow">

        <TotalsSection
          items={[
            {
              label: "Workflow",
              value:
                config.simpananWorkflowMode === "SEQ"
                  ? "Sequential"
                  : "Parallel",
            },
            {
              label: "Level",
              value: `Level ${config.simpananApprovalLevel}`,
            },
            {
              label: "Limit",
              value: config.penarikanLimit
                ? `Rp ${Number(config.penarikanLimit).toLocaleString("id-ID")}`
                : "-",
            },
          ]}
        />

        <div className="border-t border-slate-200 dark:border-slate-700 my-4" />

        <div className="space-y-3">
          <StatusItem label="Setoran Manual" active={config.setoranManualApproval} />
          <StatusItem label="Edit Saldo Manual" active={config.editSaldoManual} />
        </div>
      </div>
    </div>

    {/* ================= SHU ================= */}
    <div
      className="
        group relative
        rounded-2xl
        border border-slate-200 dark:border-slate-700
        bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl
        p-6 flex flex-col
        transition-shadow duration-300
        hover:shadow-lg
      "
    >

      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white text-base">
          SHU & Tahun Buku
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium">
          Akuntansi
        </span>
      </div>

      <div className="space-y-4 flex-grow">

        <TotalsSection
          items={[
            {
              label: "Workflow",
              value:
                config.shuWorkflowMode === "SEQ"
                  ? "Sequential"
                  : "Parallel",
            },
            {
              label: "Level",
              value: `Level ${config.shuApprovalLevel}`,
            },
          ]}
        />

        <div className="border-t border-slate-200 dark:border-slate-700 my-4" />

        <div className="space-y-3">
          <StatusItem label="Kunci SHU" active={config.kunciShuApproval} />
          <StatusItem label="Tutup Tahun Buku" active={config.tutupTahunApproval} />
        </div>
      </div>
    </div>

  </div>
</GlassCard>

      {/* ================= MUTASI ================= */}
      <GlassCard>
        <ActionBar title="Approval Mutasi Anggota" icon={<Users size={22} />} />

        {/* CHECKBOX GRID */}
        <div className="grid md:grid-cols-3 gap-3 mt-4">
          <CheckboxFilterItem
            label="Mutasi Anggota Masuk Butuh Approval"
            description="Setiap anggota baru diverifikasi pengurus"
            checked={!!config.anggotaMasukApproval}
            onChange={(v) => handleChange("anggotaMasukApproval", v)}
            variant="card"
          />

          <CheckboxFilterItem
            label="Mutasi Anggota Keluar Butuh Approval"
            description="Mencegah anggota keluar tanpa verifikasi"
            checked={!!config.anggotaKeluarApproval}
            onChange={(v) => handleChange("anggotaKeluarApproval", v)}
            variant="card"
          />

          <CheckboxFilterItem
            label="Perubahan Status Anggota Butuh Approval"
            description="Aktif ↔ Nonaktif harus melalui validasi"
            checked={!!config.perubahanStatusApproval}
            onChange={(v) => handleChange("perubahanStatusApproval", v)}
            variant="card"
          />
        </div>

        {/* DROPDOWN GRID (FULL WIDTH) */}
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Struktur Workflow Sistem
          </h3>        
        <div className="grid md:grid-cols-2 gap-4 mt-2">
          <SearchableSelect
            label="Level Approver"
            value={String(config.mutasiApprovalLevel)}
            onChange={(v) =>
              handleChange("mutasiApprovalLevel", Number(v))
            }
            options={[
              { value: "1", label: "Level 1" },
              { value: "2", label: "Level 2" },
              { value: "3", label: "Level 3" },
            ]}
          />

          <SearchableSelect
            label="Mode Workflow"
            value={config.mutasiWorkflowMode}
            onChange={(v) =>
              handleChange("mutasiWorkflowMode", v)
            }
            options={[
              { value: "SEQ", label: "Sequential (Berurutan)" },
              { value: "PAR", label: "Parallel" },
            ]}
          />
          </div>
        </div>
      </GlassCard>


      {/* ================= SIMPANAN ================= */}
      <GlassCard>
        <ActionBar
          title="Approval Transaksi Simpanan"
          icon={<Wallet size={22} />}
        />

        {/* CHECKBOX & LIMIT */}
        <div className="grid md:grid-cols-3 gap-4 mt-4 items-end">
          <CheckboxFilterItem
            label="Setoran Manual Admin Butuh Approval"
            description="Admin tidak bisa langsung menambah saldo"
            checked={!!config.setoranManualApproval}
            onChange={(v) => handleChange("setoranManualApproval", v)}
            variant="card"
          />

          <CheckboxFilterItem
            label="Izinkan Edit Saldo Manual"
            description="Jika nonaktif, fitur edit saldo terkunci total"
            checked={!!config.editSaldoManual}
            onChange={(v) => handleChange("editSaldoManual", v)}
            variant="card"
          />

          <TextInput
            label="Penarikan di atas nominal (Rp)"
            value={Number(config.penarikanLimit).toLocaleString("id-ID")}
            onChange={(val) => {
              const numeric = String(val).replace(/\D/g, "");
              handleChange("penarikanLimit", Number(numeric));
            }}
          />
        </div>

        {/* LEVEL & WORKFLOW */}
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Struktur Workflow Sistem
          </h3>          
        <div className="grid md:grid-cols-2 gap-4 mt-2">
          <SearchableSelect
            label="Level Approver"
            value={String(config.simpananApprovalLevel)}
            onChange={(v) =>
              handleChange("simpananApprovalLevel", Number(v))
            }
            options={[
              { value: "1", label: "Level 1" },
              { value: "2", label: "Level 2" },
              { value: "3", label: "Level 3" },
            ]}
          />

          <SearchableSelect
            label="Mode Workflow"
            value={config.simpananWorkflowMode}
            onChange={(v) =>
              handleChange("simpananWorkflowMode", v)
            }
            options={[
              { value: "SEQ", label: "Sequential (Berurutan)" },
              { value: "PAR", label: "Parallel" },
            ]}
          />
          </div>          
        </div>
      </GlassCard>

      {/* ================= SHU ================= */}
      <GlassCard>
        <ActionBar
          title="Approval SHU & Tahun Buku"
          icon={<CheckCircle2 size={22} />}
        />

        {/* CHECKBOX SECTION */}
        <div className="grid md:grid-cols-2 gap-4 mt-4 items-end">
          <CheckboxFilterItem
            label="Penguncian SHU Butuh Approval Ketua"
            description="Finalisasi SHU tidak bisa dilakukan sepihak"
            checked={!!config.kunciShuApproval}
            onChange={(v) => handleChange("kunciShuApproval", v)}
            variant="card"
          />

          <CheckboxFilterItem
            label="Tutup Tahun Buku Butuh Rapat Pengurus"
            description="Mencegah tutup buku tanpa musyawarah"
            checked={!!config.tutupTahunApproval}
            onChange={(v) => handleChange("tutupTahunApproval", v)}
            variant="card"
          />
        </div>

        {/* LEVEL & WORKFLOW SECTION */}
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Struktur Workflow Sistem
          </h3>           
        <div className="grid md:grid-cols-2 gap-4 mt-2">
          <SearchableSelect
            label="Level Approver"
            value={String(config.shuApprovalLevel)}
            onChange={(v) =>
              handleChange("shuApprovalLevel", Number(v))
            }
            options={[
              { value: "1", label: "Level 1" },
              { value: "2", label: "Level 2" },
              { value: "3", label: "Level 3" },
            ]}
          />

          <SearchableSelect
            label="Mode Workflow"
            value={config.shuWorkflowMode}
            onChange={(v) =>
              handleChange("shuWorkflowMode", v)
            }
            options={[
              { value: "SEQ", label: "Sequential (Berurutan)" },
              { value: "PAR", label: "Parallel" },
            ]}
           />
          </div>          
        </div>
      </GlassCard>

      {/* ================= VALIDASI ================= */}
      <GlassCard>
        <ActionBar title="Status Keamanan Sistem" />

        <TotalsSection
          items={[
            { label: "Audit Trail", value: "Aktif" },
            { label: "Jejak Digital", value: "Tercatat" },
            { label: "Keamanan Sistem", value: "Tingkat Tinggi" },
          ]}
        />

        <div className="flex justify-end mt-4">
          <ActionButton
            icon={<Save size={16} />}
            onClick={handleSave}
          >
            Simpan Konfigurasi Approval
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}