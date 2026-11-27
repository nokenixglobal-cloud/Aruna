//=========================================================
//apps\web\app\profile\payments\hooks\usePaymentAccounts.ts
//=========================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import { deletePaymentAccount, getPaymentAccounts, savePaymentAccount, setPaymentAccountActive } from "../services/payment-accounts.service";
import type { PaymentAccount, PaymentAccountForm } from "../types/payment-account.types";

const emptyForm: PaymentAccountForm = { provider: "", account_name: "", account_number: "" };

export function usePaymentAccounts() {
  const [accounts, setAccounts] = useState<PaymentAccount[]>([]);
  const [form, setForm] = useState<PaymentAccountForm>(emptyForm);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [busyAccountId, setBusyAccountId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<PaymentAccount | null>(null);
  const [error, setError] = useState("");

  const loadAccounts = useCallback(async () => {
    setLoadingAccounts(true);
    try {
      setAccounts(await getPaymentAccounts());
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Rekening pembayaran gagal dimuat.");
    } finally {
      setLoadingAccounts(false);
    }
  }, []);

  useEffect(() => { void loadAccounts(); }, [loadAccounts]);

  const beginCreate = () => {
    setSelectedId(null);
    setForm(emptyForm);
    setError("");
    setFormOpen(true);
  };

  const beginEdit = (account: PaymentAccount) => {
    setSelectedId(account.id);
    setForm({ provider: account.provider, account_name: account.account_name, account_number: account.account_number });
    setError("");
    setFormOpen(true);
  };

  const closeForm = () => {
    if (loading) return;
    setFormOpen(false);
    setSelectedId(null);
    setForm(emptyForm);
    setError("");
  };

  const save = async () => {
    if (!form.provider.trim() || !form.account_name.trim() || !form.account_number.trim()) {
      setError("Lengkapi nama bank, nama pemilik, dan nomor rekening.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await savePaymentAccount(selectedId, {
        provider: form.provider.trim(),
        account_name: form.account_name.trim(),
        account_number: form.account_number.trim(),
      });
      setFormOpen(false);
      setSelectedId(null);
      setForm(emptyForm);
      await loadAccounts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Rekening gagal disimpan.");
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (account: PaymentAccount) => {
    setBusyAccountId(account.id);
    setError("");
    try {
      await setPaymentAccountActive(account);
      await loadAccounts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Status rekening gagal diperbarui.");
    } finally {
      setBusyAccountId("");
    }
  };

  const removeAccount = async () => {
    if (!deleteTarget) return;
    setBusyAccountId(deleteTarget.id);
    setError("");
    try {
      await deletePaymentAccount(deleteTarget.id);
      if (selectedId === deleteTarget.id) closeForm();
      setDeleteTarget(null);
      await loadAccounts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Rekening gagal dihapus.");
      setDeleteTarget(null);
    } finally {
      setBusyAccountId("");
    }
  };

  return {
    accounts, form, setForm, selectedId, formOpen, loading, loadingAccounts, busyAccountId,
    deleteTarget, setDeleteTarget, error, loadAccounts, beginCreate, beginEdit, closeForm,
    save, toggleActive, removeAccount,
  };
}
