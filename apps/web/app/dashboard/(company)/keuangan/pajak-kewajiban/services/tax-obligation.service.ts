import axios from '@/lib/axios';
import { getTaxTypes } from '@/shared/base-features/tax-types/services/tax-types.service';
import type { OperationalSalesTaxRecord, TaxObligationForm, TaxObligationRecord, TaxPaymentForm, TaxPaymentRecord } from '../types/tax-obligation.types';

function unwrap<T>(response: any): T[] { const data = response?.data?.data ?? response?.data ?? response; return Array.isArray(data) ? data : []; }
export async function getTaxObligations(): Promise<TaxObligationRecord[]> { return unwrap<TaxObligationRecord>((await axios.get('/company/accounting/tax-obligations')).data); }
export async function getOperationalSalesTax(): Promise<OperationalSalesTaxRecord[]> { return unwrap<OperationalSalesTaxRecord>((await axios.get('/company/accounting/tax-obligations/operational-sales')).data); }
export async function getTaxPaymentHistory(id: string): Promise<TaxPaymentRecord[]> { return unwrap<TaxPaymentRecord>((await axios.get(`/company/accounting/tax-obligations/${encodeURIComponent(id)}/payments`)).data); }
export async function getActiveTaxTypes() { return (await getTaxTypes('COMPANY')).filter((item) => item.isActive); }
export async function getTaxCashAccounts() { return unwrap<any>((await axios.get('/company/accounting/cash-accounts')).data).filter((item) => item.is_active ?? item.isActive ?? true).map((item) => ({ value: String(item.id), label: [item.account_code ?? item.accountCode, item.account_name ?? item.accountName, item.bank_name ?? item.bankName, item.account_number ?? item.accountNumber].filter(Boolean).join(' · ') })); }
export async function createTaxObligation(form: TaxObligationForm) { return axios.post('/company/accounting/tax-obligations', { ...form, period: form.period, due_date: form.due_date || undefined, tax_base: Number(form.tax_base.replace(/\D/g, '') || 0), amount: Number(form.amount.replace(/\D/g, '')) }); }
export async function recordTaxPayment(id: string, form: TaxPaymentForm) { return axios.post(`/company/accounting/tax-obligations/${encodeURIComponent(id)}/payments`, { ...form, amount: Number(form.amount.replace(/\D/g, '')) }); }
