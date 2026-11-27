//======================================================================
// apps\web\app\admin\konfigurasi\permissions\components\PermissionsEmpty.tsx
//======================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";

export default function PermissionsEmpty() {
  return (
    <GlassCard className="p-10">
      <EmptyState
        title="Belum Ada Hak Akses"
        description="Belum ada tindakan yang terdaftar. Atur hak akses menu dan fitur untuk mulai mengelola akses role."
      />
    </GlassCard>
  );
}
