"use client";

import { useEffect, useState } from "react";
import ProcessStepper, { type ProcessStep } from "@/components/ui/common/ProcessStepper";

type TenantSetupStepperProps = {
  currentStep: 1 | 2 | 3 | 4 | 5;
  applicationStatus?: string | null;
  tenantOnly?: boolean;
};

const labels = [
  "Pilih Bidang Usaha",
  "Data Toko",
  "Dokumen Pemilik",
  "Payment",
  "Peninjauan & Selesai",
];

export default function TenantSetupStepper({ currentStep, applicationStatus, tenantOnly = false }: TenantSetupStepperProps) {
  const [isTenantSetup, setIsTenantSetup] = useState(!tenantOnly);
  useEffect(() => {
    if (!tenantOnly) return;
    try {
      setIsTenantSetup(JSON.parse(localStorage.getItem("onboarding_setup") || "{}").setup_type === "tenant");
    } catch {
      setIsTenantSetup(false);
    }
  }, [tenantOnly]);

  if (!isTenantSetup) return null;

  const normalizedStatus = String(applicationStatus || "").toUpperCase();
  const isApproved = normalizedStatus === "APPROVED";
  const isRejected = normalizedStatus === "REJECTED";
  const statusStep = normalizedStatus === "WAITING_VERIFICATION" ? 3
    : normalizedStatus === "WAITING_PAYMENT" ? 4
      : normalizedStatus === "PENDING" ? 5
        : currentStep;
  const activeStep = isApproved ? labels.length : isRejected ? 3 : statusStep;
  const steps: ProcessStep[] = labels.map((label, index) => ({
    id: `tenant-setup-${index + 1}`,
    label,
    status: isApproved || index + 1 < activeStep
      ? "completed"
      : index + 1 === activeStep
        ? "current"
        : "pending",
  }));

  return (
    <ProcessStepper
      title="Pendaftaran Dashboard Standar"
      steps={steps}
      variant="flat"
      compact
      className="mb-7"
    />
  );
}
