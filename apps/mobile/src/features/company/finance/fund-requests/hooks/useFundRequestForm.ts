import { useEffect, useMemo, useState } from 'react';
import { fetchActiveBudgets, fetchApprovalLimits, fetchFundRequestBudget, fetchFundRequestTaxTypes, createFundRequest } from '../services/fund-request.service';
import type { ApprovalLimit, FundRequestBudget, FundRequestBudgetItem, FundRequestFormValues, FundRequestTaxType } from '../types/fund-request.types';
import { parseFundRequestAmount } from '../utils/fund-request.utils';

export const createEmptyFundRequestForm = (): FundRequestFormValues => ({ amount: '', description: '', invoice_number: '', receiver_name: '', receiver_phone: '', payment_method: 'transfer', bank_name: '', bank_account: '', bank_account_name: '', use_tax: false, tax_type_id: '' });

export function useFundRequestForm(token: string | null, initialBudgetId = '', initialItemId = '') {
  const [budgets, setBudgets] = useState<FundRequestBudget[]>([]);
  const [budget, setBudget] = useState<FundRequestBudget | null>(null);
  const [approvalLimits, setApprovalLimits] = useState<ApprovalLimit[]>([]);
  const [taxTypes, setTaxTypes] = useState<FundRequestTaxType[]>([]);
  const [budgetId, setBudgetId] = useState(initialBudgetId);
  const [allocationId, setAllocationId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [typeId, setTypeId] = useState('');
  const [form, setForm] = useState<FundRequestFormValues>(createEmptyFundRequestForm);
  const [loading, setLoading] = useState(true);
  const [loadingBudget, setLoadingBudget] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!token) { setLoading(false); return () => { active = false; }; }
    setLoading(true);
    void Promise.all([fetchActiveBudgets(token), fetchApprovalLimits(token).catch(() => []), fetchFundRequestTaxTypes(token).catch(() => [])]).then(([nextBudgets, limits, taxes]) => {
      if (!active) return;
      setBudgets(nextBudgets); setApprovalLimits(limits); setTaxTypes(taxes);
      if (!budgetId && initialBudgetId) setBudgetId(initialBudgetId);
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Gagal memuat data anggaran.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    let active = true;
    if (!token || !budgetId) { setBudget(null); setAllocationId(''); setCategoryId(''); setTypeId(''); return () => { active = false; }; }
    setLoadingBudget(true); setError('');
    void fetchFundRequestBudget(token, budgetId).then((nextBudget) => {
      if (!active) return;
      setBudget(nextBudget);
      if (initialItemId) {
        for (const allocation of nextBudget.allocations ?? []) {
          const item = allocation.items.find((row) => row.id === initialItemId);
          if (item) { setAllocationId(allocation.id); setCategoryId(String(item.expense_category_id ?? '')); setTypeId(String(item.expense_type_id ?? '')); break; }
        }
      }
    }).catch((cause) => { if (active) { setBudget(null); setError(cause instanceof Error ? cause.message : 'Gagal memuat detail anggaran.'); } }).finally(() => { if (active) setLoadingBudget(false); });
    return () => { active = false; };
  }, [token, budgetId, initialItemId]);

  const allocations = budget?.allocations ?? [];
  const selectedAllocation = allocations.find((row) => row.id === allocationId) ?? null;
  const categoryOptions = useMemo(() => {
    const map = new Map<string, string>();
    (selectedAllocation?.items ?? []).forEach((item) => { if (item.expense_category_id) map.set(String(item.expense_category_id), String(item.expense_category_name ?? 'Kategori')); });
    return [...map.entries()].map(([value, label]) => ({ value, label }));
  }, [selectedAllocation]);
  const typeOptions = useMemo(() => {
    const map = new Map<string, string>();
    (selectedAllocation?.items ?? []).filter((item) => String(item.expense_category_id ?? '') === categoryId && item.expense_type_id).forEach((item) => map.set(String(item.expense_type_id), String(item.expense_type_name ?? 'Jenis pengeluaran')));
    return [...map.entries()].map(([value, label]) => ({ value, label }));
  }, [selectedAllocation, categoryId]);
  const selectedItem: FundRequestBudgetItem | null = selectedAllocation?.items.find((item) => String(item.expense_category_id ?? '') === categoryId && String(item.expense_type_id ?? '') === typeId) ?? null;
  const budgetAmount = Number(selectedItem?.budget_amount ?? 0);
  const realizationAmount = Number(selectedItem?.realization_total ?? 0);
  const remainingBudget = Math.max(0, budgetAmount - realizationAmount);
  const amount = parseFundRequestAmount(form.amount);
  const selectedTaxType = taxTypes.find((tax) => tax.id === form.tax_type_id) ?? null;
  const taxAmount = form.use_tax && selectedTaxType ? Math.round(amount * Number(selectedTaxType.rate) / 100) : 0;
  const totalAmount = amount + taxAmount;
  const requiredApproval = useMemo(() => {
    if (totalAmount <= 0 || !approvalLimits.length) return null;
    const limits = [...approvalLimits].sort((a, b) => Number(b.nominal) - Number(a.nominal));
    for (const limit of limits) if (totalAmount > Number(limit.nominal)) return { id: limit.jabatan_id, name: limit.jabatan_name };
    return null;
  }, [approvalLimits, totalAmount]);
  const canShowForm = Boolean(budgetId && allocationId && categoryId && typeId && selectedItem);

  const selectBudget = (id: string) => { setBudgetId(id); setAllocationId(''); setCategoryId(''); setTypeId(''); setForm(createEmptyFundRequestForm()); };
  const selectAllocation = (id: string) => { setAllocationId(id); setCategoryId(''); setTypeId(''); setForm(createEmptyFundRequestForm()); };
  const selectCategory = (id: string) => { setCategoryId(id); setTypeId(''); setForm((current) => ({ ...current, amount: '', use_tax: false, tax_type_id: '' })); };
  const selectType = (id: string) => { setTypeId(id); setForm((current) => ({ ...current, amount: '', use_tax: false, tax_type_id: '' })); };

  const validate = () => {
    if (!budgetId) return 'Pilih anggaran aktif terlebih dahulu.';
    if (!allocationId) return 'Pilih alokasi anggaran.';
    if (!categoryId) return 'Pilih kategori pengeluaran.';
    if (!typeId || !selectedItem) return 'Pilih jenis pengeluaran yang memiliki pagu.';
    if (amount <= 0) return 'Masukkan nominal pengajuan lebih dari nol.';
    if (amount > remainingBudget) return `Nominal melebihi sisa pagu ${remainingBudget.toLocaleString('id-ID')}.`;
    if (form.use_tax && !selectedTaxType) return taxTypes.length ? 'Pilih jenis pajak.' : 'Data jenis pajak belum tersedia.';
    if (!form.receiver_name.trim()) return 'Nama penerima wajib diisi.';
    if (form.payment_method === 'transfer' && !form.bank_name.trim()) return 'Nama bank wajib diisi untuk transfer.';
    if (form.payment_method === 'transfer' && !form.bank_account.trim()) return 'Nomor rekening wajib diisi untuk transfer.';
    if (form.payment_method === 'transfer' && !form.bank_account_name.trim()) return 'Nama pemilik rekening wajib diisi untuk transfer.';
    return '';
  };

  const submit = async (attachment?: { uri: string; name: string; mimeType?: string | null } | null) => {
    if (!token || submitting) return { id: '', error: 'Sesi tidak tersedia.' };
    const validation = validate();
    if (validation) return { id: '', error: validation };
    setSubmitting(true); setError('');
    try {
      const body = new FormData();
      body.append('budget_id', budgetId); body.append('budget_item_id', selectedItem!.id); body.append('amount', String(amount));
      const now = new Date();
      body.append('needed_date', `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`);
      body.append('description', form.description.trim()); body.append('invoice_number', form.invoice_number.trim()); body.append('receiver_name', form.receiver_name.trim()); body.append('receiver_phone', form.receiver_phone.trim()); body.append('payment_method', form.payment_method);
      body.append('bank_name', form.bank_name.trim()); body.append('bank_account', form.bank_account.trim()); body.append('bank_account_name', form.bank_account_name.trim());
      body.append('use_tax', String(form.use_tax)); body.append('tax_type_id', selectedTaxType?.id ?? ''); body.append('tax_rate', String(selectedTaxType?.rate ?? 0)); body.append('tax_amount', String(taxAmount));
      if (attachment) body.append('attachment', { uri: attachment.uri, name: attachment.name, type: attachment.mimeType || 'application/octet-stream' } as any);
      const response = await createFundRequest(token, body);
      const created = response?.data ?? response;
      return { id: String(created?.id ?? created?.request?.id ?? ''), error: '' };
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Gagal mengajukan permintaan dana.';
      setError(message); return { id: '', error: message };
    } finally { setSubmitting(false); }
  };

  return { budgets, budget, budgetId, selectBudget, allocations, allocationId, selectAllocation, categoryOptions, categoryId, selectCategory, typeOptions, typeId, selectType, selectedItem, budgetAmount, realizationAmount, remainingBudget, form, setForm, amount, selectedTaxType, taxAmount, totalAmount, requiredApproval, canShowForm, approvalLimits, taxTypes, loading, loadingBudget, submitting, error, setError, validate, submit };
}
