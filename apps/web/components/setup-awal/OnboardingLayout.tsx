//======================================================
// apps/web/components/setup-awal/OnboardingLayout.tsx
//======================================================

"use client";

import React from "react";
import { useEffect, useState } from "react";

type OnboardingLayoutProps = {
  children: React.ReactNode;
  step?: number;
  totalSteps?: number;
  setupTypeAwareProgress?: boolean;
  hideProgress?: boolean;
};

const defaultSteps = [
  "Perusahaan",
  "Bidang Usaha",
  "Unit Usaha",
  "Pricing",
  "Pembayaran",
];
const companyPricingSteps = [
  "Perusahaan",
  "Bidang Usaha",
  "Unit Usaha",
  "Add-on Menu",
  "Ringkasan Biaya",
  "Dokumen Pemilik",
  "Pembayaran",
];

export default function OnboardingLayout({
  children,
  step = 1,
  totalSteps = 5,
  setupTypeAwareProgress = false,
  hideProgress = false,
}: OnboardingLayoutProps) {
  const [isTenantSetup, setIsTenantSetup] = useState(false);

  useEffect(() => {
    if (!setupTypeAwareProgress) return;
    try {
      setIsTenantSetup(JSON.parse(localStorage.getItem("onboarding_setup") || "{}").setup_type === "tenant");
    } catch {
      setIsTenantSetup(false);
    }
  }, [setupTypeAwareProgress]);

  const showLegacyProgress = !hideProgress && (!setupTypeAwareProgress || !isTenantSetup);
  const progressSteps = totalSteps >= 6 ? companyPricingSteps : defaultSteps;

  return (
    <div className="w-full">

      {/* =================================================
          ONBOARDING PROGRESS
      ================================================= */}

      {showLegacyProgress && <div
        className="
          mx-auto
          mb-7
          w-full
          max-w-5xl
        "
      >
        <div className="flex items-center justify-between gap-2">

          {progressSteps
            .slice(0, totalSteps)
            .map((label, index) => {

              const current =
                index + 1;

              const active =
                current === step;

              const completed =
                current < step;

              return (
                <React.Fragment
                  key={label}
                >

                  <div
                    className="
                      flex
                      min-w-0
                      flex-col
                      items-center
                    "
                  >

                    <div
                      className={`
                        flex
                        h-8
                        w-8
                        items-center
                        justify-center
                        rounded-full
                        border
                        text-[10px]
                        font-bold
                        transition-all
                        duration-300

                        ${
                          active
                            ? `
                              border-[var(--primary)]
                              bg-[var(--brand-primary-soft)]
                              text-[var(--primary)]
                            `
                            : completed
                              ? `
                                border-[var(--primary)]
                                bg-[var(--primary)]
                                text-white
                              `
                              : `
                                border-[var(--border-soft)]
                                bg-[var(--surface)]
                                text-[var(--text-muted)]
                              `
                        }
                      `}
                    >
                      {current}
                    </div>

                    <span
                      className={`
                        mt-2
                        hidden
                        text-[9px]
                        font-semibold
                        sm:block

                        ${
                          active
                            ? "text-[var(--primary)]"
                            : completed
                              ? "text-[var(--text-soft)]"
                              : "text-[var(--text-muted)]"
                        }
                      `}
                    >
                      {label}
                    </span>

                  </div>


                  {index <
                    totalSteps - 1 && (
                    <div
                      className={`
                        h-px
                        flex-1
                        transition-colors
                        duration-300

                        ${
                          completed
                            ? "bg-[var(--primary)]"
                            : "bg-[var(--border-soft)]"
                        }
                      `}
                    />
                  )}

                </React.Fragment>
              );
            })}

        </div>
      </div>}


      {/* =================================================
          STEP CONTENT
      ================================================= */}

      <div
        className="
          mx-auto
          w-full
          max-w-5xl
        "
      >
        {children}
      </div>

    </div>
  );
}
