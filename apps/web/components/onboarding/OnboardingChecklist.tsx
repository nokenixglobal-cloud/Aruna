//======================================================
// apps/web/components/onboarding/OnboardingChecklist.tsx
//======================================================

"use client";

import Link from "next/link";

import {
  Check,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Lock,
} from "lucide-react";

import { useDashboard } from "@/app/dashboard/_core";

import {
  ONBOARDING_STEPS,
  type OnboardingData,
} from "./onboarding-config";

export default function OnboardingChecklist() {
  const {
    company,
    loading,
  } = useDashboard();

  if (loading || !company) {
    return null;
  }

  /*
   * =====================================================
   * COMPANY / TENANT AKTIF
   * =====================================================
   *
   * Semua data onboarding harus scoped
   * berdasarkan company/tenant aktif.
   *
   * Untuk sementara data owners dan cashAccounts
   * diambil dari property yang tersedia.
   *
   * Jika Dashboard belum menyediakan keduanya,
   * kita sambungkan ke service/API masing-masing
   * pada tahap berikutnya.
   */

  const companyUuid =
    (company as any)?.uuid ??
    (company as any)?.company_uuid ??
    (company as any)?.id ??
    "";

  const owners =
    (company as any)?.owners ?? [];

  const cashAccounts =
    (company as any)?.cashAccounts ?? [];

  const data: OnboardingData = {
    companyUuid,
    owners,
    cashAccounts,
  };

  /*
   * =====================================================
   * COMPLETION
   * =====================================================
   */

  const completedCount =
    ONBOARDING_STEPS.filter(
      (step) =>
        step.isComplete(data),
    ).length;

  const totalCount =
    ONBOARDING_STEPS.length;

  const progress =
    totalCount > 0
      ? Math.round(
          (completedCount /
            totalCount) *
            100,
        )
      : 0;

  const allComplete =
    completedCount === totalCount;

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <div
      className="
        relative
        overflow-hidden
        rounded-3xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-5
        text-[var(--fg)]
        shadow-sm
        sm:p-6
      "
    >
      {/* GLOW */}

      <div
        className="
          pointer-events-none
          absolute
          -right-16
          -top-16
          h-40
          w-40
          rounded-full
          opacity-10
          blur-3xl
        "
        style={{
          background:
            "var(--primary)",
        }}
      />

      {/* ACCENT */}

      <div
        className="
          absolute
          left-0
          right-0
          top-0
          h-px
          opacity-70
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              var(--primary),
              var(--accent),
              transparent
            )
          `,
        }}
      />

      <div className="relative z-10">

        {/* HEADER */}

        <div
          className="
            flex
            items-start
            justify-between
            gap-4
          "
        >
          <div
            className="
              flex
              min-w-0
              items-center
              gap-3
            "
          >
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <ClipboardCheck
                size={19}
              />
            </div>

            <div className="min-w-0">

              <h2
                className="
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                {allComplete
                  ? "Setup Operasional Selesai"
                  : "Setup Operasional"}
              </h2>

              <p
                className="
                  mt-0.5
                  text-[11px]
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                {allComplete
                  ? "Data minimum bisnis sudah siap digunakan."
                  : "Selesaikan langkah berikut secara berurutan."}
              </p>

            </div>
          </div>

          <div
            className="
              shrink-0
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-2.5
              py-1
              text-[10px]
              font-bold
              text-[var(--primary)]
            "
          >
            {completedCount}/{totalCount}
          </div>
        </div>

        {/* PROGRESS */}

        <div className="mt-5">

          <div
            className="
              mb-2
              flex
              items-center
              justify-between
              text-[10px]
            "
          >
            <span
              className="
                font-medium
                text-[var(--text-soft)]
              "
            >
              Progress setup
            </span>

            <span
              className="
                font-bold
                text-[var(--primary)]
              "
            >
              {progress}%
            </span>
          </div>

          <div
            className="
              h-2
              overflow-hidden
              rounded-full
              bg-[var(--surface-soft)]
            "
          >
            <div
              className="
                h-full
                rounded-full
                transition-all
                duration-500
              "
              style={{
                width:
                  `${progress}%`,
                background: `
                  linear-gradient(
                    90deg,
                    var(--primary),
                    var(--accent)
                  )
                `,
              }}
            />
          </div>
        </div>

        {/* STEPS */}

        <div className="mt-5 space-y-2">

          {ONBOARDING_STEPS.map(
            (step, index) => {

              const complete =
                step.isComplete(
                  data,
                );

              /*
               * Step pertama selalu terbuka.
               *
               * Step berikutnya hanya terbuka
               * jika step sebelumnya sudah selesai.
               */

              const previousStep =
                ONBOARDING_STEPS[
                  index - 1
                ];

              const previousComplete =
                index === 0
                  ? true
                  : previousStep.isComplete(
                      data,
                    );

              const unlocked =
                complete ||
                previousComplete;

              /*
               * Step yang belum selesai
               * dan dependency sebelumnya belum
               * selesai akan menjadi LOCKED.
               */

              const locked =
                !complete &&
                !unlocked;

              const content = (
                <div
                  className={`
                    group
                    flex
                    items-center
                    gap-3
                    rounded-2xl
                    border
                    p-3
                    transition-all
                    duration-200
                    ${
                      locked
                        ? `
                          cursor-not-allowed
                          border-transparent
                          opacity-60
                        `
                        : `
                          border-transparent
                          hover:border-[var(--border-soft)]
                          hover:bg-[var(--surface-soft)]
                        `
                    }
                  `}
                >

                  {/* STATUS */}

                  <div
                    className={`
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      border
                      ${
                        complete
                          ? `
                            border-[var(--success)]/20
                            bg-[var(--success)]/10
                            text-[var(--success)]
                          `
                          : locked
                            ? `
                              border-[var(--border-soft)]
                              bg-[var(--surface-soft)]
                              text-[var(--text-soft)]
                            `
                            : `
                              border-[var(--primary)]/20
                              bg-[var(--brand-primary-soft)]
                              text-[var(--primary)]
                            `
                      }
                    `}
                  >

                    {complete ? (
                      <Check
                        size={16}
                        strokeWidth={3}
                      />
                    ) : locked ? (
                      <Lock
                        size={14}
                      />
                    ) : (
                      <Circle
                        size={15}
                      />
                    )}

                  </div>

                  {/* TEXT */}

                  <div
                    className="
                      min-w-0
                      flex-1
                    "
                  >

                    <div
                      className="
                        text-xs
                        font-semibold
                        text-[var(--fg)]
                      "
                    >
                      {index + 1}.{" "}
                      {step.title}
                    </div>

                    <div
                      className="
                        mt-0.5
                        text-[10px]
                        leading-4
                        text-[var(--text-soft)]
                      "
                    >
                      {complete
                        ? "Sudah lengkap"
                        : locked
                          ? `Selesaikan ${
                              previousStep.title
                            } terlebih dahulu`
                          : step.description}
                    </div>

                  </div>

                  {/* ACTION */}

                  {!complete &&
                    !locked && (
                      <span
                        className="
                          flex
                          shrink-0
                          items-center
                          gap-1
                          text-[10px]
                          font-semibold
                          text-[var(--primary)]
                          opacity-0
                          transition-opacity
                          group-hover:opacity-100
                        "
                      >
                        Mulai

                        <ChevronRight
                          size={14}
                        />
                      </span>
                    )}

                </div>
              );

              if (locked) {
                return (
                  <div
                    key={step.id}
                  >
                    {content}
                  </div>
                );
              }

              return (
                <Link
                  key={step.id}
                  href={step.href}
                >
                  {content}
                </Link>
              );
            },
          )}

        </div>

        {/* READY */}

        {allComplete && (
          <div
            className="
              mt-4
              rounded-2xl
              border
              border-[var(--success)]/20
              bg-[var(--success)]/10
              px-4
              py-3
              text-center
              text-xs
              font-semibold
              text-[var(--success)]
            "
          >
            ✓ Setup minimum selesai.
            Anda siap masuk ke dashboard.
          </div>
        )}

      </div>
    </div>
  );
}