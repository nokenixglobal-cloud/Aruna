"use client";

import { useEffect, useState } from "react";
import { readSetupPaymentDraft, resolveSetupType } from "../services/payment.service";
import type { SetupPaymentDraft } from "../types/payment.types";

export function usePaymentSetup() {
  const [draft, setDraft] = useState<SetupPaymentDraft>({});

  useEffect(() => {
    setDraft(readSetupPaymentDraft());
  }, []);

  return {
    draft,
    isTenant: resolveSetupType(draft) === "tenant",
  };
}
