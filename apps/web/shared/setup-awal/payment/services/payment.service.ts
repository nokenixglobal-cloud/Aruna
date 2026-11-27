import type { SetupPaymentDraft } from "../types/payment.types";

export const setupPaymentApiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export function readSetupPaymentDraft(): SetupPaymentDraft {
  try {
    return JSON.parse(localStorage.getItem("onboarding_setup") || "{}");
  } catch {
    return {};
  }
}

export function resolveSetupType(draft: SetupPaymentDraft): SetupPaymentDraft["setup_type"] {
  // Prefer the actual onboarding payload over a stale mode left by an earlier
  // tenant session in shared localStorage.
  if (draft.setup_type === "organizer") return "organizer";
  if (draft.step1_company) return "company";
  if (draft.setup_type === "company") return "company";
  if (draft.tenant_application) return "tenant";
  return draft.setup_type;
}

export function getSetupPaymentSuccessPath() {
  return resolveSetupType(readSetupPaymentDraft()) === "tenant"
    ? "/setup-awal/tenant-waiting-approval"
    : "/setup-awal/waiting-approval";
}
