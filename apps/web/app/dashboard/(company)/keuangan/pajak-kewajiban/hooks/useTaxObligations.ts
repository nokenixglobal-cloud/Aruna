'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { TaxType } from '@/shared/base-features/tax-types/types/tax-types.types';
import { getActiveTaxTypes, getOperationalSalesTax, getTaxCashAccounts, getTaxObligations } from '../services/tax-obligation.service';
import type { OperationalSalesTaxRecord, TaxObligationRecord } from '../types/tax-obligation.types';

export function useTaxObligations() {
  const [records, setRecords] = useState<TaxObligationRecord[]>([]);
  const [operationalSalesTax, setOperationalSalesTax] = useState<OperationalSalesTaxRecord[]>([]);
  const [taxTypes, setTaxTypes] = useState<TaxType[]>([]);
  const [cashAccounts, setCashAccounts] = useState<{ value: string; label: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reload = useCallback(async () => { setLoading(true); setError(''); try { const [rows, sources, types, accounts] = await Promise.all([getTaxObligations(), getOperationalSalesTax(), getActiveTaxTypes(), getTaxCashAccounts().catch(() => [])]); setRecords(rows); setOperationalSalesTax(sources); setTaxTypes(types); setCashAccounts(accounts); } catch (cause) { setError((cause as any)?.response?.data?.message || (cause instanceof Error ? cause.message : 'Data pajak gagal dimuat.')); } finally { setLoading(false); } }, []);
  useEffect(() => { void reload(); }, [reload]);
  const summary = useMemo(() => ({ outstanding: records.reduce((sum, row) => sum + row.outstanding_amount, 0), overdue: records.filter((row) => row.status === 'OVERDUE').reduce((sum, row) => sum + row.outstanding_amount, 0), openCount: records.filter((row) => row.status !== 'PAID').length, paidCount: records.filter((row) => row.status === 'PAID').length, operationalTax: operationalSalesTax.reduce((sum, row) => sum + row.tax_amount, 0), operationalCount: operationalSalesTax.length }), [records, operationalSalesTax]);
  return { records, operationalSalesTax, taxTypes, cashAccounts, loading, error, reload, summary };
}
