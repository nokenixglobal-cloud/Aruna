//=====================================================================
// apps/web/app/admin/unit-usaha/components/UnitUsahaEmpty.tsx
//=====================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";

interface Props {
  search?: string;
  bidangUsaha?: string;
  status?: string;
  kabupatenId?: string;
}

export default function UnitUsahaEmpty({
  search,
  bidangUsaha,
  status,
  kabupatenId,
}: Props) {
  const isFiltering =
    Boolean(search?.trim())
    || bidangUsaha !== "all"
    || (status && status !== "all")
    || Boolean(kabupatenId);

  return (
    <GlassCard className="overflow-hidden p-0">
      <div
        className="
          flex
          min-h-[340px]

          items-center
          justify-center

          px-6
          py-12
        "
      >
        <EmptyState
          title={
            isFiltering
              ? "Data Unit Usaha Tidak Ditemukan"
              : "Belum Ada Data Unit Usaha"
          }
          description={
            isFiltering
              ? "Tidak ada data yang sesuai dengan pencarian atau filter yang dipilih."
              : "Saat ini belum terdapat data unit usaha yang dapat ditampilkan."
          }
        />
      </div>
    </GlassCard>
  );
}
