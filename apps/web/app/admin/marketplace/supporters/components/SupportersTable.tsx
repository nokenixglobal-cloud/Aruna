// ============================================================
// apps/web/app/admin/marketplace/supporters/components/SupportersTable.tsx
// ============================================================

"use client";

import { useState } from "react";

import {
  Building2,
  Globe,
  Handshake,
  MapPin,
  Pencil,
  Power,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import SectionTitle from "@/components/ui/common/SectionTitle";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import type { SystemSupporter } from "../types/supporters.types";

// ============================================================
// LOGO URL
// ============================================================

// Samakan penanganan URL dengan modul SponsorsTable.
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
)
  .replace(/\/api\/?$/, "")
  .replace(/\/$/, "");

function getSupporterLogo(
  logoUrl?: string | null,
): string | null {
  if (!logoUrl) return null;

  const value = logoUrl.trim();

  if (!value) return null;

  // URL absolut digunakan apa adanya.
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  // Konversi path Windows menjadi URL backend.
  if (/^[a-zA-Z]:[\\/]/.test(value)) {
    const normalizedPath = value.replace(/\\/g, "/");

    const uploadsIndex = normalizedPath
      .toLowerCase()
      .lastIndexOf("/uploads/");

    if (uploadsIndex === -1) return null;

    return `${API_BASE}${normalizedPath.slice(uploadsIndex)}`;
  }

  // Path relatif diarahkan ke backend.
  const path = value.startsWith("/")
    ? value
    : `/${value}`;

  return `${API_BASE}${path}`;
}

function getSupporterInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function SupporterLogo({
  src,
  name,
}: {
  src: string | null;
  name: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src && failedSrc !== src);

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-white">
      {showImage ? (
        <img
          src={src ?? undefined}
          alt={`Logo ${name}`}
          className="h-full w-full object-contain p-1.5"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span className="text-xs font-bold tracking-wide text-[var(--primary)]">
          {getSupporterInitials(name) || "?"}
        </span>
      )}
    </div>
  );
}

// ============================================================
// PROPS
// ============================================================

interface Props {
  items: SystemSupporter[];
  isSuperAdmin: boolean;
  provinceFilter: string;
  provinceOptions: { value: string; label: string }[];
  onProvinceFilterChange: (value: string) => void;
  description: string;
  onEdit: (item: SystemSupporter) => void;
  onToggle: (item: SystemSupporter) => void;
  onDelete: (item: SystemSupporter) => void;
}

// ============================================================
// COMPONENT
// ============================================================

export default function SupportersTable({
  items,
  isSuperAdmin,
  provinceFilter,
  provinceOptions,
  onProvinceFilterChange,
  description,
  onEdit,
  onToggle,
  onDelete,
}: Props) {
  return (
    <div className="space-y-4">
      <GlassCard className="px-4 py-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle
            title="Daftar Organisasi Pendukung"
            subtitle={description}
            icon={
              <span className="flex h-7 w-7 items-center justify-center text-[var(--primary)]">
                <Handshake size={24} />
              </span>
            }
            divider={false}
            variant="bold"
            className="mb-0"
          />

          {isSuperAdmin && (
            <SearchableSelect
              ariaLabel="Filter wilayah organisasi pendukung"
              placeholder="Semua wilayah"
              searchPlaceholder="Cari wilayah..."
              emptyMessage="Wilayah tidak ditemukan"
              options={[
                { value: "", label: "Semua wilayah" },
                { value: "__national__", label: "Nasional" },
                ...provinceOptions,
              ]}
              value={provinceFilter}
              onChange={onProvinceFilterChange}
              icon={<MapPin size={16} />}
              sortOptions={false}
              containerClassName="w-full sm:w-[24rem] lg:w-[28rem]"
            />
          )}
        </div>
      </GlassCard>

      <GlassCard className="p-5 sm:p-6">

      {/* TABLE */}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead>
            <tr className="border-b border-[var(--border)]">
              {[
                "Organisasi",
                "Cakupan Wilayah",
                "Website",
                "Status",
              ].map((heading) => (
                <th
                  key={heading}
                  className="
                    px-4 py-3
                    text-[10px] font-semibold
                    uppercase tracking-[0.1em]
                    text-[var(--text-muted)]
                  "
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border)]">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="
                    px-4 py-12 text-center
                    text-sm text-[var(--text-muted)]
                  "
                >
                  <div className="flex flex-col items-center gap-2">
                    <Building2 size={26} />
                    <span>
                      Tidak ada organisasi pendukung pada wilayah yang dipilih.
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const logoSrc = getSupporterLogo(
                  item.logo_url,
                );

                return (
                  <tr
                    key={item.id}
                    className="
                      transition
                      hover:bg-[var(--surface-hover)]
                    "
                  >
                    {/* ORGANISASI */}

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2.5">
                        <SupporterLogo
                          src={logoSrc}
                          name={item.name}
                        />

                        <RowActionMenu
                          actions={[
                            {
                              label: "Edit",
                              icon: <Pencil size={15} />,
                              onClick: () => onEdit(item),
                            },
                            {
                              label: item.is_active
                                ? "Nonaktifkan"
                                : "Aktifkan",
                              icon: <Power size={15} />,
                              onClick: () => onToggle(item),
                            },
                            {
                              label: "Hapus",
                              icon: <Trash2 size={15} />,
                              onClick: () => onDelete(item),
                              danger: true,
                            },
                          ]}
                        />

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--fg)]">
                            {item.name}
                          </p>

                          <p className="mt-1 text-xs text-[var(--text-muted)]">
                            {item.code}
                          </p>

                          {item.description && (
                            <p className="mt-1 max-w-xs truncate text-xs text-[var(--text-muted)]">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* CAKUPAN WILAYAH */}

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 text-sm text-[var(--fg)]">
                        {item.provinsi_id ? (
                          <MapPin
                            size={15}
                            className="shrink-0 text-[var(--primary)]"
                          />
                        ) : (
                          <Globe
                            size={15}
                            className="shrink-0 text-[var(--primary)]"
                          />
                        )}

                        <span>
                          {item.provinsi_name?.trim() ||
                            (item.provinsi_id
                              ? "Nama provinsi tidak tersedia"
                              : "Nasional")}
                        </span>
                      </div>
                    </td>

                    {/* WEBSITE */}

                    <td className="px-4 py-4">
                      {item.website ? (
                        <a
                          href={item.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="
                            text-sm text-[var(--primary)]
                            transition hover:underline
                          "
                        >
                          Kunjungi website
                        </a>
                      ) : (
                        <span className="text-sm text-[var(--text-muted)]">
                          -
                        </span>
                      )}
                    </td>

                    {/* STATUS */}

                    <td className="px-4 py-4">
                      <span
                        className={`
                          inline-flex items-center gap-1.5
                          rounded-full px-2.5 py-1
                          text-xs font-medium
                          ${
                            item.is_active
                              ? "bg-emerald-500/10 text-emerald-600"
                              : "bg-[var(--surface)] text-[var(--text-muted)]"
                          }
                        `}
                      >
                        <ShieldCheck size={13} />
                        {item.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* FOOTER */}

      <div className="mt-4 border-t border-[var(--border)] pt-4">
        <p className="text-xs text-[var(--text-muted)]">
          Menampilkan {items.length} organisasi pendukung.
        </p>
      </div>
      </GlassCard>
    </div>
  );
}
