//=======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\kontrak-dokumen\hooks\useContracts.ts
//=======================================================================================
'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchContractEmployees, fetchContracts } from '../services/contractService';
import type { ContractEmployee, ContractSummary, EmployeeContract } from '../types/contract';

const EMPTY_SUMMARY: ContractSummary = { total: 0, active: 0, expiring: 0, expired: 0, drafts: 0 };

export function useContracts() {
  const [contracts, setContracts] = useState<EmployeeContract[]>([]);
  const [employees, setEmployees] = useState<ContractEmployee[]>([]);
  const [summary, setSummary] = useState<ContractSummary>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [contractResponse, employeeResponse] = await Promise.all([
        fetchContracts(),
        fetchContractEmployees(),
      ]);
      setContracts(contractResponse.data ?? []);
      setSummary(contractResponse.summary ?? EMPTY_SUMMARY);
      setEmployees(employeeResponse.data ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Data kontrak gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  return { contracts, employees, summary, loading, error, reload };
}
