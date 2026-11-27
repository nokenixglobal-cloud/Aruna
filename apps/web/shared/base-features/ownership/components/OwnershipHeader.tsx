//======================================================
// apps\web\shared\base-features\ownership\components\OwnershipHeader.tsx
//======================================================

"use client";

import {
  Plus,
  Users,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  OwnershipHeaderProps,
} from "../types/ownership.types";

export default function OwnershipHeader({
  mode,
  onAdd,
}: OwnershipHeaderProps) {

  const isKoperasi =
    mode === "koperasi";

  return (
    <PageHeader
      title={
        isKoperasi
          ? "Daftar Anggota Koperasi"
          : "Daftar Kepemilikan Perusahaan"
      }

      subtitle={
        isKoperasi
          ? "Anggota adalah pemilik koperasi."
          : "Kelola pemegang saham dan pemilik perusahaan."
      }

      icon={Users}

      className="mt-8"

      actions={
        !isKoperasi ? (
          <ActionButton
            variant="primary"
            icon={Plus}
            onClick={onAdd}
          >
            Tambah Pemilik
          </ActionButton>
        ) : undefined
      }
    />
  );
}