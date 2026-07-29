//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pengaturan\standart-produksi\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  SlidersHorizontal,
  ArrowLeft,
  Save,
  Egg,
  Milk,
  Scale,
  TrendingUp,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import TextInput from "@/components/ui/forms/TextInput";
import SelectInput from "@/components/ui/forms/SelectInput";

export default function StandartProduksiPage() {
  const router = useRouter();
  const params = useParams();
  const unitId = params?.unitId as string;

  const [saving, setSaving] = useState(false);

  if (!unitId) return null;

  async function handleSave() {
    setSaving(true);
    setTimeout(() => setSaving(false), 1200);
  }

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Standart Produksi"
        subtitle="Atur parameter default telur, susu, bobot, panen, dan target performa"
        icon={<SlidersHorizontal size={24} />}
        className="mt-3"
        gradient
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

      {/* KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <GlassCard className="p-5">
          <div className="flex items-center gap-3">
            <Egg size={20} className="text-amber-500" />
            <div>
              <div className="text-xs opacity-60">Target Telur</div>
              <div className="font-bold text-lg">92%</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-3">
            <Milk size={20} className="text-cyan-500" />
            <div>
              <div className="text-xs opacity-60">Target Susu</div>
              <div className="font-bold text-lg">18 L</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-3">
            <Scale size={20} className="text-emerald-500" />
            <div>
              <div className="text-xs opacity-60">Bobot Panen</div>
              <div className="font-bold text-lg">2.2 Kg</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-3">
            <TrendingUp size={20} className="text-violet-500" />
            <div>
              <div className="text-xs opacity-60">Growth Target</div>
              <div className="font-bold text-lg">+12%</div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* FORM */}
      <GlassCard className="p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Parameter Produksi Default</h3>
          <StatusPill label="Ready" color="green" />
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
          <SelectInput
            label="Jenis Ternak"
            options={[
              { label: "Ayam Petelur", value: "layer" },
              { label: "Ayam Broiler", value: "broiler" },
              { label: "Sapi Perah", value: "dairy" },
              { label: "Sapi Potong", value: "beef" },
            ]}
          />

          <TextInput label="Target Produksi Harian" placeholder="92%" />
          <TextInput label="FCR Maksimal" placeholder="1.65" />
          <TextInput label="Mortalitas Maksimal" placeholder="3%" />

          <TextInput label="Bobot Panen Target" placeholder="2.2 Kg" />
          <TextInput label="Umur Panen Target" placeholder="35 Hari" />
          <TextInput label="Target Susu / Hari" placeholder="18 Liter" />
          <TextInput label="Margin Minimal" placeholder="15%" />
        </div>

        <div className="flex gap-3 pt-2">
          <ActionButton
            icon={Save}
            label={saving ? "Menyimpan..." : "Simpan Konfigurasi"}
            onClick={handleSave}
          />
          <ActionButton label="Reset" variant="secondary" />
        </div>
      </GlassCard>

      {/* FOOTER */}
      <GlassCard className="p-5 text-sm text-gray-600 dark:text-gray-400">
        Konfigurasi ini akan menjadi acuan default pada modul produksi,
        laporan performa, dan analisa profitabilitas.
      </GlassCard>
    </div>
  );
}