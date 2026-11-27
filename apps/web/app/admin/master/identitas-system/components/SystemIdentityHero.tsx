// ============================================================
// apps/web/app/admin/master/identitas-system/components/SystemIdentityHero.tsx
// ============================================================

"use client";

import { ShieldCheck } from "lucide-react";

import Image from "next/image";
import { useState } from "react";

import type { SystemCompany } from "../types/system-identity.types";
import { getSystemInitials } from "./systemIdentityInitials";

interface Props {
  data: SystemCompany;
}

export default function SystemIdentityHero({
  data,
}: Props) {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);

  return (
    <section aria-label="Identitas Sistem">

      {/* ======================================================
          HERO
      ====================================================== */}

      <div
        className="
          px-2
          py-4
          sm:px-4
          sm:py-6
        "
      >
        <div
          className="
            flex
            flex-col
            gap-6
            sm:flex-row
            sm:items-center
          "
        >

          {/* ==================================================
              LOGO
              PNG TRANSPARAN
              TANPA FRAME / BACKGROUND
          ================================================== */}

          <div
            className="
              flex
              size-20
              sm:size-24
              shrink-0
              relative
              items-center
              justify-center
            "
          >
            {(!data.logo_url || failedLogoUrl === data.logo_url) && (
              <span
                className="absolute inset-0 grid place-items-center rounded-2xl bg-[var(--primary)]/10 text-2xl font-bold tracking-wide text-[var(--primary)]"
                aria-label={`Inisial ${data.name}`}
              >
                {getSystemInitials(data.name)}
              </span>
            )}
            {data.logo_url ? (
              <Image
                key={data.logo_url}
                src={data.logo_url}
                alt={data.name}
                width={96}
                height={96}
                unoptimized
                onError={(event) => {
                  setFailedLogoUrl(data.logo_url ?? null);
                }}
                className="
                  relative
                  h-full
                  w-full
                  object-contain
                "
              />
            ) : null}
          </div>

          {/* ==================================================
              IDENTITY
          ================================================== */}

          <div className="min-w-0 flex-1">

            <div className="flex flex-wrap items-center gap-2">

              {/* SYSTEM BADGE */}

              <span
                className="
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-full
                  bg-[var(--primary)]
                  px-2.5
                  py-1
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.15em]
                  text-[var(--primary-foreground)]
                "
              >
                <ShieldCheck size={11} />
                SYSTEM
              </span>

              {/* STATUS */}

              <span
                className={
                  data.is_active
                    ? `
                      rounded-full
                      border
                      border-emerald-500/20
                      bg-emerald-500/5
                      px-2.5
                      py-1
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-[0.12em]
                      text-emerald-600
                    `
                    : `
                      rounded-full
                      border
                      border-red-500/20
                      bg-red-500/5
                      px-2.5
                      py-1
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-[0.12em]
                      text-red-500
                    `
                }
              >
                {data.is_active
                  ? "Aktif"
                  : "Nonaktif"}
              </span>

            </div>

            {/* NAME */}

            <h2
              className="
                mt-3
                text-2xl
                font-bold
                tracking-tight
                text-[var(--fg)]
                sm:text-3xl
              "
            >
              {data.name}
            </h2>

            {/* TAGLINE */}

            {data.tagline && (
              <p
                className="
                  mt-1
                  text-sm
                  font-medium
                  text-[var(--primary)]
                "
              >
                {data.tagline}
              </p>
            )}

            {/* CODE */}

            <p
              className="
                mt-3
                font-mono
                text-[11px]
                text-[var(--text-muted)]
              "
            >
              CODE: {data.code}
            </p>

          </div>

        </div>
      </div>

      {/* ======================================================
          DESCRIPTION
      ====================================================== */}

      {data.description && (
        <div
          className="
            border-t
            border-[var(--border-soft)]
            px-6
            py-5
            sm:px-8
          "
        >
          <p
            className="
              text-sm
              leading-7
              text-[var(--text-soft)]
            "
          >
            {data.description}
          </p>
        </div>
      )}

    </section>
  );
}
