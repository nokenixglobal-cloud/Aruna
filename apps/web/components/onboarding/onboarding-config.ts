//======================================================
// apps/web/components/onboarding/onboarding-config.ts
//======================================================

export interface OnboardingData {
  companyUuid: string;

  /**
   * Data kepemilikan company/tenant aktif.
   */
  owners: unknown[];

  /**
   * Data akun kas company/tenant aktif.
   */
  cashAccounts: unknown[];
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  href: string;
  required: boolean;

  /**
   * Menentukan apakah data step sudah lengkap.
   */
  isComplete: (
    data: OnboardingData,
  ) => boolean;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "company-ownership",
    title: "Kepemilikan Perusahaan",
    description:
      "Lengkapi minimal satu data kepemilikan perusahaan.",
    href:
      "/dashboard/company-profile/kepemilikan",
    required: true,
    isComplete: ({ owners }) =>
      owners.length > 0,
  },

  {
    id: "cash-account",
    title: "Akun Kas",
    description:
      "Buat minimal satu akun kas untuk mendukung transaksi keuangan.",
    href:
      "/dashboard/keuangan/pengaturan/akun-kas",
    required: true,
    isComplete: ({ cashAccounts }) =>
      cashAccounts.length > 0,
  },
];