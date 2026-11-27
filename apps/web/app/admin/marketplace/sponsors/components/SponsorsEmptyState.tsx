// ============================================================
// apps/web/app/admin/marketplace/sponsors/components/SponsorsEmptyState.tsx
// ============================================================

"use client";

import { Building2 } from "lucide-react";

import EmptyState from "@/components/ui/common/EmptyState";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function SponsorsEmptyState() {
  return (
    <GlassCard className="flex min-h-[200px] items-center justify-center p-4">
      <EmptyState
        title="Belum Ada Sponsor"
        description="Tambahkan sponsor untuk mengelola logo dan informasi sponsor yang ditampilkan pada marketplace sesuai provinsi."
        icon={<Building2 size={34} />}
      />
    </GlassCard>
  );
}
