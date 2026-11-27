//=====================================================================
//apps\web\app\profile\data-diri\components\IdentityProgressStepper.tsx
//=====================================================================
"use client";

import { useRouter } from "next/navigation";
import { Check, ClipboardList, MapPin, UserRound } from "lucide-react";
import ProcessStepper, { type ProcessStep } from "@/components/ui/common/ProcessStepper";

type IdentityStep = "summary" | "biodata" | "address" | "complete";

export default function IdentityProgressStepper({
  activeStep,
  profileComplete,
  shippingAddressComplete = false,
  nextPath = "/profile/data-diri/selesai",
}: {
  activeStep: IdentityStep;
  profileComplete: boolean;
  shippingAddressComplete?: boolean;
  nextPath?: string;
}) {
  const router = useRouter();
  const safeNext = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/profile/data-diri/selesai";
  const steps: ProcessStep[] = [
    {
      id: "summary",
      label: "Ringkasan",
      status: activeStep === "summary" ? "current" : "completed",
      icon: <ClipboardList size={17} />,
      disabled: activeStep === "summary",
    },
    {
      id: "biodata",
      label: "Biodata Pribadi",
      status: activeStep === "biodata" ? "current" : profileComplete ? "completed" : "pending",
      icon: <UserRound size={17} />,
      disabled: activeStep === "biodata",
    },
    {
      id: "address",
      label: "Alamat Pengiriman",
      status: activeStep === "address" ? "current" : shippingAddressComplete || activeStep === "complete" ? "completed" : profileComplete ? "pending" : "blocked",
      icon: <MapPin size={17} />,
      disabled: !profileComplete,
    },
    {
      id: "complete",
      label: "Selesai",
      status: activeStep === "complete" ? "current" : "pending",
      icon: <Check size={17} />,
      disabled: !shippingAddressComplete,
    },
  ];

  return (
    <>
      <ProcessStepper
        variant="card"
        orientation="auto"
        title="Lengkapi identitas akun"
        showProgress={false}
        className={`identity-progress-stepper identity-progress-stepper--${activeStep}`}
        steps={steps}
        onStepClick={(step) => {
          if (step.id === "summary") {
            router.push(`/profile/data-diri?next=${encodeURIComponent(safeNext)}`);
          } else if (step.id === "biodata") {
            router.push(`/profile/data-diri/biodata-pribadi?next=${encodeURIComponent(safeNext)}`);
          } else if (step.id === "address" && profileComplete) {
            router.push(`/profile/data-diri/alamat-pengiriman?next=${encodeURIComponent(safeNext)}`);
          } else if (step.id === "complete" && shippingAddressComplete) {
            router.push(`/profile/data-diri/selesai?next=${encodeURIComponent(safeNext)}`);
          }
        }}
      />
      <style jsx>{`
        :global(.identity-progress-stepper .ps-item:not(:last-child)::before) {
          left: 28px;
          width: 4px;
        }
        :global(.identity-progress-stepper--summary .ps-item:not(:last-child)::before) {
          display: none;
        }
        :global(.identity-progress-stepper--biodata .ps-item:nth-child(n + 2)::before),
        :global(.identity-progress-stepper--address .ps-item:nth-child(n + 3)::before),
        :global(.identity-progress-stepper--complete .ps-item:nth-child(n + 4)::before) {
          display: none;
        }
        @container (min-width: 800px) {
          :global(.identity-progress-stepper .ps-item:not(:last-child)::before) {
            left: calc(50% + 22px);
            right: calc(22px - 50%);
            top: 28px;
            bottom: auto;
            width: auto;
            height: 4px;
          }
          :global(.identity-progress-stepper--summary .ps-item:not(:last-child)::before) {
            display: none;
          }
          :global(.identity-progress-stepper--biodata .ps-item:nth-child(n + 2)::before),
          :global(.identity-progress-stepper--address .ps-item:nth-child(n + 3)::before),
          :global(.identity-progress-stepper--complete .ps-item:nth-child(n + 4)::before) {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
