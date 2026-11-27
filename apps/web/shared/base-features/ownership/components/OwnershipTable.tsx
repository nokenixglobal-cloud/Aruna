//======================================================
// apps\web\shared\base-features\ownership\components\OwnershipTable.tsx
//======================================================

"use client";

import { Trash2 } from "lucide-react";

import CartTable from "@/shared/unit-features/penjualan/components/CartTable";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  OwnershipTableProps,
  CompanyOwner,
  CooperativeOwner,
} from "../types/ownership.types";

export default function OwnershipTable({
  mode,
  data,
  loading = false,
  onDelete,
  onDetail,
}: OwnershipTableProps) {
  if (mode === "koperasi") {
    const columns: any[] = [
      {
        key: "no",
        label: "No",
        width: 60,
        render: (
          _row: CooperativeOwner,
          index: number,
        ) => (
          <span
            className="
              font-medium
              text-[var(--text-soft)]
            "
          >
            {index + 1}
          </span>
        ),
      },

      {
        key: "nomor_anggota",
        label: "No. Anggota",
      },

      {
        key: "nama",
        label: "Nama Anggota",
      },

      {
        key: "status",
        label: "Status",
        render: (
          row: CooperativeOwner,
        ) => (
          <span
            className="
              inline-flex
              items-center
              rounded-full
              border
              border-[var(--primary)]/20
              bg-[var(--brand-primary-soft)]
              px-2.5
              py-1
              text-[10px]
              font-semibold
              text-[var(--primary)]
            "
          >
            {row.status || "-"}
          </span>
        ),
      },

      {
        key: "no_hp",
        label: "No. HP",
      },

      {
        key: "email",
        label: "Email",
      },

      {
        key: "total_simpanan",
        label: "Total Simpanan",
        render: (
          row: CooperativeOwner,
        ) => (
          <span
            className="
              font-semibold
              text-[var(--fg)]
            "
          >
            Rp{" "}
            {Number(
              row.total_simpanan || 0,
            ).toLocaleString("id-ID")}
          </span>
        ),
      },

      {
        key: "aksi",
        label: "Aksi",
        render: (
          row: CooperativeOwner,
        ) => (
          <ActionButton
            variant="secondary"
            onClick={() =>
              onDetail?.(row.id)
            }
          >
            Detail
          </ActionButton>
        ),
      },
    ];

    return (
      <CartTable
        columns={columns}
        data={data}
        striped
        hoverable
        loading={loading}
      />
    );
  }

  const columns: any[] = [
    {
      key: "no",
      label: "No",
      width: 60,
      render: (
        _row: CompanyOwner,
        index: number,
      ) => (
        <span
          className="
            font-medium
            text-[var(--text-soft)]
          "
        >
          {index + 1}
        </span>
      ),
    },

    {
      key: "name",
      label: "Nama Pemilik",
      render: (
        row: CompanyOwner,
      ) => (
        <span
          className="
            font-semibold
            text-[var(--fg)]
          "
        >
          {row.name || "-"}
        </span>
      ),
    },

    {
      key: "nik",
      label: "No. KTP",
      render: (
        row: CompanyOwner,
      ) => (
        <span className="text-[var(--text-soft)]">
          {row.nik || "-"}
        </span>
      ),
    },

    {
      key: "npwp",
      label: "NPWP",
      render: (
        row: CompanyOwner,
      ) => (
        <span className="text-[var(--text-soft)]">
          {row.npwp || "-"}
        </span>
      ),
    },

    {
      key: "address",
      label: "Alamat",
      render: (
        row: CompanyOwner,
      ) => (
        <span
          className="
            block
            max-w-[280px]
            truncate
            text-[var(--text-soft)]
          "
          title={row.address || "-"}
        >
          {row.address || "-"}
        </span>
      ),
    },

    {
      key: "aksi",
      label: "Aksi",
      render: (
        row: CompanyOwner,
      ) => (
        <ActionButton
          variant="destructive"
          onClick={() =>
            onDelete(row.id)
          }
        >
          <Trash2 size={16} />
        </ActionButton>
      ),
    },
  ];

  return (
    <CartTable
      columns={columns}
      data={data}
      striped
      hoverable
      loading={loading}
    />
  );
}
