//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-system\MenusPage.tsx
//======================================================

"use client";

import {
  useRouter,
} from "next/navigation";

import {
  ArrowLeft,
  FolderTree,
  Layers3,
  CheckCircle2,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import SystemMenuCard from "./components/SystemMenuCard";

import useMenus from "./hooks/useMenus";

/* =====================================================
   COMPONENT
===================================================== */

export default function MenusPage() {

  const router =
    useRouter();

  const menus =
    useMenus();

  return (
    <div
      className="
        px-6
        pb-24
        space-y-6
      "
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <PageHeader
        title="Konfigurasi Menu System"
        subtitle="Atur struktur menu global yang digunakan oleh System."
        icon={<FolderTree size={22} />}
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={<FolderTree size={21} />}
          title="Menu System Aktif"
          value={menus.config.menu_ids.length}
          description="Menu yang digunakan di area System"
          tone="success"
          variant="glass"
        />
        <SummaryCard
          icon={<Layers3 size={21} />}
          title="Menu Utama"
          value={menus.getChildren(null).length}
          description="Menu utama pada navigasi System"
          tone="info"
          variant="glass"
        />
        <SummaryCard
          icon={<CheckCircle2 size={21} />}
          title="Master Menu"
          value={menus.masterMenus.length}
          description="Pilihan menu yang tersedia"
          tone="warning"
          variant="glass"
        />
      </div>

      {/* =================================================
          ERROR
      ================================================= */}

      {menus.errorMessage && (

        <GlassCard
          className="
            border-red-500/30
            bg-red-500/5
            px-4
            py-3
          "
        >

          <p
            className="
              text-xs
              font-medium
              text-red-500
            "
          >
            {menus.errorMessage}
          </p>

        </GlassCard>

      )}

      {/* =================================================
          SYSTEM MENU
      ================================================= */}

      <SystemMenuCard
        menus={menus}
      />

    </div>
  );
}
