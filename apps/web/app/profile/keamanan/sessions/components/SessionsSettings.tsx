//======================================================================
//apps\web\app\profile\keamanan\sessions\components\SessionsSettings.tsx 
//======================================================================
"use client";

import { useRouter } from "next/navigation";
import { Monitor, LogOut, ArrowLeft } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SecuritySectionHeader from "../../components/SecuritySectionHeader";

export default function SessionsSettings({ embedded = false }: { embedded?: boolean }) {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <SecuritySectionHeader
        icon={<Monitor size={21} strokeWidth={1.8} />}
        title="Perangkat dan Sesi Login"
        description="Pantau perangkat yang mengakses akun Anda. Akhiri sesi yang tidak dikenali untuk membantu menjaga keamanan informasi pribadi."
      />

      {/* Session list */}
      <GlassCard className="overflow-hidden p-0">
        <div className="flex items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <div>
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              Perangkat Aktif
            </h3>
            <p className="mt-1 text-sm text-[var(--text-soft)]">
              Sesi login akun Anda akan ditampilkan di sini.
            </p>
          </div>

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]">
            <Monitor size={19} strokeWidth={1.8} />
          </div>
        </div>

        <div className="border-t border-[var(--border-soft)] px-5 py-10 sm:px-6">
          <div className="mx-auto flex max-w-sm flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]">
              <Monitor size={22} strokeWidth={1.6} />
            </div>

            <p className="mt-4 text-sm font-medium text-[var(--fg)]">
              Informasi sesi belum tersedia
            </p>
            <p className="mt-1.5 text-sm leading-6 text-[var(--text-soft)]">
              Daftar perangkat, waktu login, dan status sesi akan muncul
              setelah data sesi tersedia.
            </p>
          </div>
        </div>
      </GlassCard>

      <StickyActionCard
        icon={<LogOut size={17} />}
        title="Pengelolaan sesi login"
        description="Akhiri sesi perangkat lain setelah fitur pengelolaan sesi akun tersedia."
        className="w-full"
        actionsClassName="flex-col-reverse sm:flex-row [&>button]:w-full sm:[&>button]:w-auto"
        actions={
          <>
            {!embedded && (
              <ActionButton
                variant="outline"
                icon={ArrowLeft}
                onClick={() => router.push("/profile/keamanan")}
              >
                Batal
              </ActionButton>
            )}
            <ActionButton variant="danger" icon={LogOut} disabled>
              Logout Semua Perangkat
            </ActionButton>
          </>
        }
      />
    </div>
  );
}
