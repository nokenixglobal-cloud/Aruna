//======================================================
// apps\web\shared\base-features\ownership\components\OwnershipEmptyState.tsx
//======================================================

"use client";

import {
  Users,
} from "lucide-react";

import EmptyState from "@/components/ui/common/EmptyState";

import type {
  OwnershipMode,
} from "../types/ownership.types";

interface Props {
  mode: OwnershipMode;
  onCreate: () => void;
}

export default function OwnershipEmptyState({
  mode,
  onCreate,
}: Props) {

  const isKoperasi =
    mode === "koperasi";

  return (
    <EmptyState
      variant="dashed"
      icon={
        <Users
          size={28}
        />
      }
      title={
        isKoperasi
          ? "Belum Ada Anggota"
          : "Belum Ada Data Kepemilikan"
      }
      description={
        isKoperasi
          ? "Belum terdapat anggota koperasi yang terdaftar."
          : "Belum terdapat data pemilik atau pemegang saham perusahaan."
      }
      actionLabel={
        isKoperasi
          ? "Tambah Anggota"
          : "Tambah Pemilik"
      }
      onAction={
        onCreate
      }
    />
  );
}