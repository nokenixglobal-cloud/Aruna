import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { fetchExpenseFormData, createExpense } from '../services/expense.service';
import type { ApprovedFundRequest, ExpenseBudget, ExpenseBudgetAllocation, ExpenseBudgetItem, ExpenseCashAccount, ExpenseFormValues, ExpensePaymentMethod, ExpenseSelectOption } from '../types/expense.types';
import { parseExpenseAmount } from '../utils/expense.utils';

const initialForm = (): ExpenseFormValues => ({ date: new Date().toISOString().slice(0, 10), cash_account_id: '', payment_method_code: '', description: '', reference_no: '', amount: '' });

export function useExpenseForm() {
  const { token } = useAuth();
  const [form, setForm] = useState<ExpenseFormValues>(initialForm);
  const [source, setSource] = useState<'request' | 'direct'>('request');
  const [requests, setRequests] = useState<ApprovedFundRequest[]>([]);
  const [accounts, setAccounts] = useState<ExpenseCashAccount[]>([]);
  const [budgets, setBudgets] = useState<ExpenseBudget[]>([]);
  const [methods, setMethods] = useState<ExpensePaymentMethod[]>([]);
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [requestId, setRequestId] = useState('');
  const [allocationId, setAllocationId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [typeId, setTypeId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!token) { setLoading(false); return () => { active = false; }; }
    setLoading(true);
    void fetchExpenseFormData(token).then((data) => {
      if (!active) return;
      setRequests(data.requests); setAccounts(data.accounts); setBudgets(data.budgets); setMethods(data.methods); setBalances(data.balances);
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Gagal memuat opsi transaksi.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  const selectedRequest = requests.find((row) => row.id === requestId) ?? null;
  const activeAllocations = useMemo(() => budgets.filter((budget) => String(budget.status ?? '').toLowerCase() === 'active').flatMap((budget) => budget.allocations ?? []), [budgets]);
  const allocations: ExpenseBudgetAllocation[] = useMemo(() => {
    const seen = new Set<string>();
    return activeAllocations.filter((row) => { if (seen.has(row.id)) return false; seen.add(row.id); return true; });
  }, [activeAllocations]);
  const categoryOptions: ExpenseSelectOption[] = useMemo(() => {
    const categories = new Map<string, string>();
    allocations.filter((row) => !allocationId || row.id === allocationId).flatMap((row) => row.items ?? []).forEach((item) => {
      if (item.expense_category_id && item.expense_category_name) categories.set(String(item.expense_category_id), String(item.expense_category_name));
    });
    return [...categories.entries()].map(([value, label]) => ({ value, label }));
  }, [allocations, allocationId]);
  const typeOptions: ExpenseSelectOption[] = useMemo(() => allocations.filter((row) => !allocationId || row.id === allocationId).flatMap((row) => row.items ?? []).filter((item) => String(item.expense_category_id ?? '') === categoryId && item.expense_type_id).map((item) => ({ value: String(item.expense_type_id), label: String(item.expense_type_name ?? 'Jenis pengeluaran'), description: item.note ?? undefined })), [allocations, allocationId, categoryId]);
  const selectedAllocation = allocations.find((row) => row.id === allocationId) ?? null;
  const selectedItem: ExpenseBudgetItem | null = useMemo(() => {
    if (source === 'request' && selectedRequest) {
      const budget = budgets.find((row) => row.id === selectedRequest.budget_id);
      const allocation = budget?.allocations?.find((row) => row.id === selectedRequest.allocation_id);
      return allocation?.items?.find((item) => item.id === selectedRequest.budget_item_id) ?? null;
    }
    return selectedAllocation?.items?.find((item) => String(item.expense_category_id ?? '') === categoryId && String(item.expense_type_id ?? '') === typeId) ?? null;
  }, [source, selectedRequest, budgets, selectedAllocation, categoryId, typeId]);
  const cashBalance = Number(balances[form.cash_account_id] ?? 0);
  const budgetAmount = Number(selectedItem?.budget_amount ?? 0);
  const realizationAmount = Number(selectedItem?.realization_total ?? 0);
  const availableAmount = Math.max(0, budgetAmount - realizationAmount);
  const amount = parseExpenseAmount(form.amount);
  const exceedsCash = Boolean(form.cash_account_id) && amount > cashBalance;
  const exceedsBudget = Boolean(selectedItem) && amount > availableAmount;
  const sourceValid = source === 'request' ? Boolean(selectedRequest) : Boolean(allocationId && categoryId && typeId);
  const valid = Boolean(sourceValid && selectedItem && form.date && form.cash_account_id && form.payment_method_code && amount > 0 && !exceedsCash && !exceedsBudget);

  useEffect(() => {
    if (!selectedRequest || source !== 'request') return;
    setForm((current) => ({ ...current, reference_no: selectedRequest.invoice_number ?? '', description: selectedRequest.description ?? '', amount: String(Number(selectedRequest.amount ?? 0) || '') , payment_method_code: selectedRequest.payment_method ?? current.payment_method_code }));
  }, [selectedRequest, source]);

  const changeSource = (value: 'request' | 'direct') => {
    setSource(value); setError('');
    setCategoryId(''); setTypeId(''); setAllocationId('');
    if (value === 'direct') { setRequestId(''); setForm((current) => ({ ...current, reference_no: '', description: '', amount: '' })); }
  };

  const selectRequest = (id: string) => { setRequestId(id); if (!id) setForm((current) => ({ ...current, reference_no: '', description: '', amount: '' })); };
  const selectAllocation = (id: string) => { setAllocationId(id); setCategoryId(''); setTypeId(''); };
  const selectCategory = (id: string) => { setCategoryId(id); setTypeId(''); };

  const submit = async (proof?: { uri: string; name: string; mimeType?: string | null } | null) => {
    if (!token || !valid || submitting) return false;
    setSubmitting(true); setError('');
    try {
      const body = new FormData();
      if (source === 'request' && selectedRequest) {
        body.append('fund_request_id', selectedRequest.id);
        if (selectedRequest.budget_id) body.append('budget_id', selectedRequest.budget_id);
        if (selectedRequest.budget_item_id) body.append('budget_item_id', selectedRequest.budget_item_id);
        if (selectedRequest.allocation_id) body.append('allocation_id', selectedRequest.allocation_id);
      } else {
        body.append('allocation_id', allocationId);
        if (selectedItem?.id) body.append('budget_item_id', selectedItem.id);
      }
      const selectedCategoryId = source === 'request' ? selectedRequest?.expense_category_id : categoryId;
      const selectedTypeId = source === 'request' ? selectedRequest?.expense_type_id : typeId;
      if (selectedCategoryId) body.append('expense_category_id', selectedCategoryId);
      if (selectedTypeId) body.append('expense_type_id', selectedTypeId);
      body.append('date', form.date); body.append('amount', String(amount)); body.append('description', form.description.trim()); body.append('reference_no', form.reference_no.trim());
      body.append('cash_account_id', form.cash_account_id); body.append('payment_method_code', form.payment_method_code); body.append('source', source);
      if (proof) body.append('payment_proof', { uri: proof.uri, name: proof.name, type: proof.mimeType || 'application/octet-stream' } as any);
      await createExpense(token, body);
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal menyimpan transaksi pengeluaran.');
      return false;
    } finally { setSubmitting(false); }
  };

  const reset = () => { setForm(initialForm()); setSource('request'); setRequestId(''); setAllocationId(''); setCategoryId(''); setTypeId(''); setError(''); };

  return { form, setForm, source, changeSource, requests, selectedRequest, requestId, selectRequest, allocations, allocationId, selectAllocation, categoryOptions, categoryId, selectCategory, typeOptions, typeId, setTypeId, accounts, methods, cashBalance, budgetAmount, realizationAmount, availableAmount, selectedItem, amount, exceedsCash, exceedsBudget, valid, loading, submitting, error, setError, submit, reset };
}
