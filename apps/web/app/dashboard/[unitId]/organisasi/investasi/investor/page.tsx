//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\investasi\investor\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Users,
  ArrowLeft,
  UserPlus,
  Wallet,
  BadgeCheck,
  Activity,
  ShieldCheck,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectInput from "@/components/ui/forms/SelectInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";

export default function InvestasiInvestorPage() {
  const router = useRouter();
  const params = useParams();
  const unitId = params?.unitId as string;

  const [saving, setSaving] = useState(false);

  if (!unitId) return null;

  async function handleSave() {
    setSaving(true);
    setTimeout(() => setSaving(false), 1200);
  }

  const rows = [
    {
      nama: "Budi Santoso",
      paket: "Sapi Potong Premium",
      nilai: "Rp 50.000.000",
      status: "Aktif",
    },
    {
      nama: "PT Nusantara Makmur",
      paket: "Kambing Qurban",
      nilai: "Rp 120.000.000",
      status: "Aktif",
    },
    {
      nama: "Rina Amelia",
      paket: "Ayam Petelur",
      nilai: "Rp 10.000.000",
      status: "Verifikasi",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Data Investor"
        subtitle="Kelola investor, profil, dan kepesertaan investasi ternak"
        icon={<Users size={24} />}
        gradient
        className="mt-3"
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

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={Users} label="Investor Aktif" value="186" />
        <SummaryCard icon={UserPlus} label="Baru Bulan Ini" value="24" />
        <SummaryCard icon={Wallet} label="Total Dana" value="Rp 2.48 M" />
        <SummaryCard icon={BadgeCheck} label="Terverifikasi" value="173" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Tambah Investor</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Nama Investor" placeholder="Budi Santoso" />
            <TextInput label="No. HP" placeholder="08xxxxxxxxxx" />
            <TextInput label="Email" placeholder="nama@email.com" />

            <SelectInput
              label="Tipe Investor"
              options={[
                { label: "Perorangan", value: "personal" },
                { label: "Perusahaan", value: "company" },
                { label: "Komunitas", value: "group" },
              ]}
            />

            <SelectInput
              label="Paket Investasi"
              options={[
                { label: "Sapi Potong Premium", value: "sapi" },
                { label: "Kambing Qurban", value: "kambing" },
                { label: "Ayam Petelur", value: "ayam" },
              ]}
            />

            <TextInput label="Nilai Investasi" placeholder="Rp 25.000.000" />
          </div>

          <TextAreaInput
            label="Alamat / Catatan"
            placeholder="Alamat investor atau informasi tambahan..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Investor"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Cepat</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Investor Terbesar</div>
            <div className="text-xl font-bold mt-1">PT Nusantara</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Rata-rata Ticket Size</div>
            <div className="text-xl font-bold mt-1">Rp 13.3 Jt</div>
          </div>

          <div className="rounded-2xl border p-4 flex items-center gap-3">
            <ShieldCheck size={18} />
            <span className="text-sm">
              KYC investor tersimpan dan aman.
            </span>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Daftar Investor</h3>
          <StatusPill label="3 Data Terbaru" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Nama</th>
                <th className="text-left py-3">Paket</th>
                <th className="text-left py-3">Nilai</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.nama}</td>
                  <td className="py-3">{row.paket}</td>
                  <td className="py-3">{row.nilai}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Aktif" ? "green" : "yellow"
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}