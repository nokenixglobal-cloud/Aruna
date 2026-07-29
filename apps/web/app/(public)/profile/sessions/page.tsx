//=========================================================
// D:\aruna\apps\web\app\(public)\profile\sessions\page.tsx
//=========================================================

"use client";

import { ArrowLeft, Monitor, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";


export default function SessionsPage() {
  const router = useRouter();

  return (
    <div className="space-y-8">
      <div className="-mt-4 flex items-center justify-between">
        <PageHeader
          title="Perangkat & Login"
          subtitle="Pantau perangkat yang memiliki akses ke akun Anda"
          className="!mb-0"
        />
        <QuickAction
          icon={ArrowLeft}
          label="Kembali"
         onClick={() => router.push("/profile/keamanan")}
       />
     </div>

      <GlassCard className="p-6 space-y-6">

        <div className="flex items-start gap-3 text-emerald-600 dark:text-emerald-400">
          <ShieldCheck size={20} />
          <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
            Anda dapat melihat perangkat yang sedang login dan menghentikan sesi
            yang mencurigakan untuk menjaga keamanan akun.
          </p>
        </div>

        <div className="flex items-center justify-between border-t pt-4 border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <Monitor size={18} className="text-neutral-500" />
            <div>
              <p className="text-sm font-medium">Perangkat Aktif</p>
              <p className="text-xs text-muted-foreground">
                Daftar sesi login akan tampil di sini.
              </p>
            </div>
          </div>

          <ActionButton variant="outline">
            Logout Semua Perangkat
          </ActionButton>
        </div>

      </GlassCard>

    </div>
  );
}
