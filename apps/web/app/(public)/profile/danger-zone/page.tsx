//===================================================
// D:\aruna\apps\web\app\profile\danger-zone\page.tsx
//===================================================

//===================================================
// D:\aruna\apps\web\app\profile\danger-zone\page.tsx
//===================================================

"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, AlertTriangle } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function DangerZonePage() {
  const router = useRouter();

  return (
    <div className="space-y-8">

      {/* ===== HEADER + BACK BUTTON ===== */}
      <div className="-mt-4 flex items-center justify-between">
        <PageHeader
          title="Danger Zone"
          subtitle="Tindakan berisiko yang mempengaruhi status dan keberadaan akun Anda"
          className="!mb-0"
        />

        {/* BACK BUTTON (native, bukan QuickAction) */}
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold
                     bg-white/70 backdrop-blur-xl border border-black/5
                     hover:bg-white hover:border-black/10
                     dark:bg-slate-900/40 dark:text-gray-200 dark:border-white/10
                     transition-all"
        >
          <ArrowLeft size={18} />
          Kembali
        </button>
      </div>

      {/* ===== WARNING CARD ===== */}
      <GlassCard className="border border-red-300/70 dark:border-red-500/40 bg-red-50/70 dark:bg-red-500/5 p-6 space-y-6">
        
        <div className="flex items-start gap-3 text-red-600 dark:text-red-400">
          <AlertTriangle size={20} />
          <p className="text-sm leading-relaxed">
            Area ini berisi aksi sensitif. Perubahan yang dilakukan mungkin
            tidak dapat dibatalkan.
          </p>
        </div>

        <div className="flex flex-col gap-4 pt-4 border-t border-red-200 dark:border-red-500/20">
          
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-medium text-sm">Nonaktifkan Akun</h4>
              <p className="text-xs text-muted-foreground">
                Akun akan dinonaktifkan sementara dan bisa diaktifkan kembali.
              </p>
            </div>

            <ActionButton
              variant="outline"
              className="border-red-400 text-red-600 hover:bg-red-50"
            >
              Nonaktifkan
            </ActionButton>
          </div>

          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-medium text-sm text-red-700 dark:text-red-400">
                Tutup Akun Permanen
              </h4>
              <p className="text-xs text-muted-foreground">
                Semua data akan dihapus permanen dan tidak dapat dipulihkan.
              </p>
            </div>

            <ActionButton variant="danger">
              Hapus Permanen
            </ActionButton>
          </div>

        </div>
      </GlassCard>

    </div>
  );
}
