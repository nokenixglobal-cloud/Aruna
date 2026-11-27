//======================================================================
// apps/web/app/admin/users/components/UsersToolbar.tsx
//======================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import { RegionOption } from "../types/users.types";

interface UsersToolbarProps {
  search: string;
  role: string;
  status: string;
  kabupaten: RegionOption | null;
  kabupatenOptions: RegionOption[];

  onSearchChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onKabupatenChange: (
    value: RegionOption | null
  ) => void;
}

export default function UsersToolbar({
  search,
  role,
  status,
  kabupaten,
  kabupatenOptions,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onKabupatenChange,
}: UsersToolbarProps) {
  return (
    <GlassCard className="p-5">
      <div
        className="
          grid
          grid-cols-1
          gap-5
          lg:grid-cols-4
          lg:items-end
        "
      >
        {/* SEARCH */}

        <SearchInput
          label="Cari User"
          placeholder="Cari nama atau email..."
          value={search}
          onChange={onSearchChange}
        />

        {/* ROLE */}

        <SearchableSelect
          label="Role"
          placeholder="Semua Role"
          value={role}
          onChange={(value) =>
            onRoleChange(value as string)
          }
          options={[
            {
              value: "all",
              label: "Semua Role",
            },
            {
              value: "buyer",
              label: "Buyer",
            },
            {
              value: "seller",
              label: "Seller",
            },
            {
              value: "admin",
              label: "Administrator",
            },
          ]}
        />

        {/* STATUS */}

        <SearchableSelect
          label="Status"
          placeholder="Semua Status"
          value={status}
          onChange={(value) =>
            onStatusChange(value as string)
          }
          options={[
            {
              value: "all",
              label: "Semua Status",
            },
            {
              value: "active",
              label: "Aktif",
            },
            {
              value: "inactive",
              label: "Nonaktif",
            },
          ]}
        />

        {/* KOTA / KABUPATEN */}

        <SearchableSelect
          label="Kota / Kabupaten"
          placeholder="Semua Kota / Kabupaten"
          searchPlaceholder="Cari kota atau kabupaten..."
          emptyMessage="Kota / Kabupaten tidak ditemukan"
          value={kabupaten?.id || "all"}
          options={[
            {
              value: "all",
              label: "Tampilkan Semua",
            },
            ...kabupatenOptions.map(
              (item) => ({
                value: item.id,
                label: item.name,
              })
            ),
          ]}
          sortOptions={false}
          onChange={(value) => {
            if (value === "all") {
              onKabupatenChange(null);
              return;
            }

            const selected =
              kabupatenOptions.find(
                (item) =>
                  item.id === value
              );

            onKabupatenChange(
              selected ?? null
            );
          }}
        />
      </div>
    </GlassCard>
  );
}
