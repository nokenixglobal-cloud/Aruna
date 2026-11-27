"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";

export default function RolesEmpty() {
  return (
    <GlassCard className="p-10">
      <EmptyState
        title="Belum Ada Scope"
        description="Buat scope terlebih dahulu untuk menambahkan role."
      />
    </GlassCard>
  );
}
