//======================================================
// apps\web\shared\unit-features\penjualan\hooks\usePayment.ts
//======================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import PaymentService from "../services/payment.service";
import type {
  PaymentMethod,
  PaymentMode,
  PaymentQr,
  PaymentStatus,
} from "../types/payment";

/* =====================================================
   PROPS
===================================================== */

interface UsePaymentProps {
  total: number;
  dpInitial?: number;
}

/* =====================================================
   HOOK
===================================================== */

export default function usePayment({
  total,
  dpInitial = 0,
}: UsePaymentProps) {
  /* ==========================================
     STATE
  ========================================== */

  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [payMode, setPayMode] = useState<PaymentMode>("full");
  const [cash, setCash] = useState(0);
  const [cashAccountId, setCashAccountId] =
    useState<string | null>(null);  
  const [dp, setDp] = useState(0);
  const [qr, setQr] = useState<PaymentQr | null>(null);
  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatus | null>(null);
  const [loadingQr, setLoadingQr] = useState(false);

  /* ==========================================
     EFFECT
  ========================================== */

  useEffect(() => {
    if (!open) {
      return;
    }

    setDp(Number(dpInitial || 0));
  }, [open, dpInitial]);

  /* ==========================================
     CALCULATION
  ========================================== */

  const payable = useMemo(() => {
    return payMode === "full" ? total : dp;
  }, [total, dp, payMode]);

  const remaining = useMemo(() => {
    return Math.max(total - dp, 0);
  }, [total, dp]);

  const change = useMemo(() => {
    return Math.max(cash - payable, 0);
  }, [cash, payable]);

  const canSubmit = useMemo(() => {
    if (!method) {
      return false;
    }

    if (payMode === "dp") {
      return dp > 0 && cash >= dp;
    }

    return cash >= total;
  }, [method, payMode, dp, cash, total]);

  /* ==========================================
     RESET
  ========================================== */

  const reset = () => {
    setMethod(null);
    setPayMode("full");
    setCash(0);
    setCashAccountId(null);
    setDp(Number(dpInitial || 0));
    setQr(null);
    setPaymentStatus(null);
  };

  const generateQr = async (
    payMode: PaymentMode,
    amount: number,
  ) => {
    setPayMode(payMode);
    setLoadingQr(true);

    try {
      const result = await PaymentService.generateQr({
        orderNumber: crypto.randomUUID(),
        amount,
      });

      setQr(result);

      return result;
    } finally {
      setLoadingQr(false);
    }
  };

  const checkPaymentStatus = async () => {
    if (!qr) {
      return null;
    }

    const result = await PaymentService.checkPaymentStatus(
      qr.reference,
    );

    setPaymentStatus(result);

    return result;
  };

  /* ==========================================
     RETURN
  ========================================== */

  return {
    open,
    setOpen,

    method,
    setMethod,

    payMode,
    setPayMode,

    cash,
    setCash,
    cashAccountId,
    setCashAccountId,
    dp,
    setDp,

    payable,
    remaining,
    change,

    canSubmit,

    qr,
    loadingQr,
    paymentStatus,

    generateQr,
    checkPaymentStatus,

    reset,
  };
}