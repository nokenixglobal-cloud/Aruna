//======================================================
// apps/web/app/dashboard/[contextUuid]/not-found.tsx
//======================================================

"use client";

import Link from "next/link";

import {
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

/* =====================================================
   COMPONENT
===================================================== */

export default function NotFound() {
  return (
    <div
      className="
        flex
        items-center
        justify-center
        min-h-[70vh]
        px-6
      "
    >
      <GlassCard
        className="
          w-full
          max-w-xl
          p-8
          text-center
          space-y-6
        "
      >
        <div className="flex justify-center">
          <div
            className="
              flex
              h-16
              w-16
              items-center
              justify-center
              rounded-full
              bg-amber-100
              text-amber-600
              dark:bg-amber-900/30
              dark:text-amber-300
            "
          >
            <AlertTriangle size={32} />
          </div>
        </div>

        <div className="space-y-2">
          <h1
            className="
              text-2xl
              font-bold
            "
          >
            Dashboard Tidak Ditemukan
          </h1>

          <p
            className="
              text-sm
              text-gray-500
              dark:text-gray-400
            "
          >
            Dashboard yang Anda akses tidak tersedia,
            telah dihapus, atau Anda tidak memiliki hak
            akses untuk membuka dashboard ini.
          </p>
        </div>

        <div className="flex justify-center">
          <Link href="/dashboard">
            <ActionButton
              variant="primary"
              icon={ArrowLeft}
            >
              Kembali ke Dashboard
            </ActionButton>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}