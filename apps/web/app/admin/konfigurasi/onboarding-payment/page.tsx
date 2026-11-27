"use client";

import AdminGuard from "../../adminGuard";
import OnboardingPaymentSettingsPage from "./components/OnboardingPaymentSettingsPage";

export default function Page() {
  return (
    <AdminGuard>
      <OnboardingPaymentSettingsPage />
    </AdminGuard>
  );
}
