//======================================
// apps/web/lib/storage/register.ts
//======================================

import type { RegisterFormData } from "@/types/auth";

const FORM_KEY = "registerFormDraft";

export function getRegisterDraft(): Partial<RegisterFormData> | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = sessionStorage.getItem(FORM_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    return parsed as Partial<RegisterFormData>;
  } catch {
    return null;
  }
}

export function saveRegisterDraft(
  form: RegisterFormData
): void {
  if (typeof window === "undefined") {
    return;
  }

  sessionStorage.setItem(
    FORM_KEY,
    JSON.stringify(form)
  );
}

export function clearRegisterDraft(): void {
  if (typeof window === "undefined") {
    return;
  }

  sessionStorage.removeItem(FORM_KEY);
}