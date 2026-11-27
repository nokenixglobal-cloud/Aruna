//===========================================================================
//apps\web\app\profile\keamanan\danger-zone\components\DangerZoneSettings.tsx
//===========================================================================

"use client";

import { AlertTriangle, UserRoundX } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SecuritySectionHeader from "../../components/SecuritySectionHeader";

export default function DangerZonePage() {
  return (
    <div className="space-y-6">
      <SecuritySectionHeader
        icon={<UserRoundX size={21} strokeWidth={1.8} />}
        title="Zona Berbahaya"
        description="Tinjau tindakan sensitif terkait akun Anda. Beberapa perubahan dapat berdampak permanen dan tidak dapat dibatalkan."
      />

      <GlassCard className="!space-y-6 !border-red-300/70 !bg-red-50/70 !p-6 dark:!border-red-500/40 dark:!bg-red-500/5">
        <div className="flex items-start gap-3 text-red-600 dark:text-red-400">
          <AlertTriangle size={20} />
          <p className="text-sm leading-relaxed">
            Area ini berisi aksi sensitif. Perubahan yang dilakukan mungkin
            tidak dapat dibatalkan.
          </p>
        </div>

        <div className="flex flex-col gap-4 border-t border-red-200 pt-4 dark:border-red-500/20">
          <div className="flex items-center justify-between gap-4">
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

          <div className="flex items-center justify-between gap-4">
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
