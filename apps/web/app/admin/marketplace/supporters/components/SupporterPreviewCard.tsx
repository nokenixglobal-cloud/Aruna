// ============================================================
// apps/web/app/admin/marketplace/supporters/components/SupporterPreviewCard.tsx
// ============================================================

"use client";

import {
  Building2,
  ExternalLink,
  Globe,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";

import type { SystemSupporter } from "../types/supporters.types";

interface Props {
  data: SystemSupporter;
}

export default function SupporterPreviewCard({ data }: Props) {
  const isNational = !data.provinsi_id;

  return (
    <GlassCard className="overflow-hidden">
      {/* HEADER */}

      <div className="relative overflow-hidden border-b border-[var(--border)] bg-gradient-to-br from-[var(--brand-primary-soft)] to-transparent p-6">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[var(--primary)]/5" />

        <div className="relative flex items-start gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm">
            {data.logo_url ? (
              <img
                src={data.logo_url}
                alt={`Logo ${data.name}`}
                className="h-full w-full object-contain p-3"
              />
            ) : (
              <Building2
                size={30}
                className="text-[var(--text-muted)]"
              />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--primary)]">
              <ShieldCheck size={12} />
              Organisasi Pendukung
            </span>

            <h2 className="mt-3 break-words text-lg font-bold text-[var(--fg)]">
              {data.name}
            </h2>

            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {data.code}
            </p>
          </div>
        </div>
      </div>

      {/* INFORMATION */}

      <div className="space-y-5 p-6">
        <SectionTitle title="Informasi Organisasi" />

        <p className="text-sm leading-6 text-[var(--text-muted)]">
          {data.description || "Belum ada deskripsi organisasi."}
        </p>

        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
            {isNational ? (
              <Globe size={17} />
            ) : (
              <MapPin size={17} />
            )}
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Cakupan Wilayah
            </p>

            <p className="mt-1 text-sm font-medium text-[var(--fg)]">
              {isNational
                ? "Nasional"
                : data.provinsi_name || data.provinsi_id}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
              data.is_active
                ? "bg-emerald-500/10 text-emerald-600"
                : "bg-[var(--surface)] text-[var(--text-muted)]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                data.is_active ? "bg-emerald-500" : "bg-[var(--text-muted)]"
              }`}
            />
            {data.is_active ? "Aktif" : "Nonaktif"}
          </span>

          {data.website && (
            <a
              href={data.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--primary)] transition hover:underline"
            >
              Kunjungi Website
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
    </GlassCard>
  );
}