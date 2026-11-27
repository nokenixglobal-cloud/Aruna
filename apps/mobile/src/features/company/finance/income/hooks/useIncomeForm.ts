import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { createIncome, fetchIncomeMasterData } from '../services/income.service';
import type { IncomeFormValues } from '../types/income.types';

const blankForm = (): IncomeFormValues => ({ income_date: new Date().toISOString().slice(0, 10), cash_account_id: '', category_id: '', type_id: '', amount: '', payment_method: '', reference_no: '', description: '' });

export function useIncomeForm() {
  const { token } = useAuth();
  const [form, setForm] = useState<IncomeFormValues>(blankForm);
  const [accounts, setAccounts] = useState<any[]>([]); const [categories, setCategories] = useState<any[]>([]); const [methods, setMethods] = useState<any[]>([]); const [balances, setBalances] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true); const [submitting, setSubmitting] = useState(false); const [error, setError] = useState('');
  useEffect(() => { if (!token) { setLoading(false); return; } void fetchIncomeMasterData(token).then((data) => { setAccounts(data.accounts); setCategories(data.categories); setMethods(data.methods); setBalances(data.balances); }).catch((cause) => setError(cause instanceof Error ? cause.message : 'Data pilihan pemasukan gagal dimuat.')).finally(() => setLoading(false)); }, [token]);
  const selectedCategory = categories.find((category) => category.id === form.category_id);
  const types = selectedCategory?.types ?? [];
  const cashBalance = balances[form.cash_account_id] ?? 0;
  const valid = Boolean(token && form.income_date && form.cash_account_id && form.category_id && form.type_id && Number(form.amount) > 0);
  const setField = useCallback(<K extends keyof IncomeFormValues>(key: K, value: IncomeFormValues[K]) => setForm((current) => ({ ...current, [key]: value, ...(key === 'category_id' ? { type_id: '' } : {}) })), []);
  const submit = useCallback(async () => {
    if (!token || !valid) return false;
    setSubmitting(true); setError('');
    try { await createIncome(token, { ...form, amount: Number(form.amount), payment_method: form.payment_method, reference_no: form.reference_no.trim(), description: form.description.trim() }); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Pemasukan gagal disimpan.'); return false; }
    finally { setSubmitting(false); }
  }, [form, token, valid]);
  const reset = useCallback(() => setForm(blankForm()), []);
  return { form, accounts, categories, methods, types, cashBalance, loading, submitting, error, valid, setField, submit, reset };
}
