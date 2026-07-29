//=========================================================
// D:\aruna\apps\web\app\(public)\profile\privacy\page.tsx
//=========================================================

"use client";

import { Download, History, Shield } from "lucide-react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function PrivacyPage() {
  const router = useRouter();
    
  return (
    <div className="space-y-8">
      <div className="-mt-4 flex items-center justify-between">
        <PageHeader
          title="Privasi & Data"
          subtitle="Kontrol bagaimana data Anda disimpan dan digunakan oleh sistem"
          className="!mb-0"
        />
        <QuickAction
          icon={ArrowLeft}
          label="Kembali"
         onClick={() => router.push("/profile/data-diri")}
       />
     </div>
     
      {/* ================= STATUS INFO ================= */}
      <GlassCard className="p-6 flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 flex items-center justify-center">
          <Shield size={24} />
        </div>
        <div>
          <h3 className="font-semibold text-sm mb-1">Keamanan Data Anda</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Kami menjaga data Anda sesuai standar keamanan sistem. Anda memiliki kendali penuh untuk mengakses, mengunduh, dan meninjau riwayat penggunaan data.
          </p>
        </div>
      </GlassCard>

      {/* ================= ACTION CARDS ================= */}
      <div className="grid md:grid-cols-2 gap-6">

        <GlassCard className="p-6 flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-3">
            <Download className="text-emerald-500" />
            <h4 className="font-semibold text-sm">Unduh Data Akun</h4>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Dapatkan salinan seluruh data akun Anda dalam format yang dapat dibaca.
          </p>
          <ActionButton variant="outline">
            Unduh Data Saya
          </ActionButton>
        </GlassCard>

        <GlassCard className="p-6 flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-3">
            <History className="text-emerald-500" />
            <h4 className="font-semibold text-sm">Riwayat Persetujuan Data</h4>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Lihat catatan persetujuan penggunaan data yang pernah Anda berikan.
          </p>
          <ActionButton variant="outline">
            Lihat Riwayat
          </ActionButton>
        </GlassCard>

      </div>
    </div>
  );
}
