//=======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\kontrak-dokumen\services\contractService.ts
//=======================================================================================
import type { ContractEmployee, ContractFormValues, ContractsResponse } from '../types/contract';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API}/company-hrd/contracts${path}`, {
    ...init,
    credentials: 'include',
    cache: 'no-store',
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(', ') : payload?.message;
    throw new Error(message || 'Data kontrak gagal diproses.');
  }
  return payload as T;
}

export function fetchContracts(search = '') {
  return request<ContractsResponse>(`?search=${encodeURIComponent(search)}`);
}

export function fetchContractEmployees() {
  return request<{ data: ContractEmployee[] }>('/employees');
}

export function previewContractNumber(contractType: string, year: number) {
  return request<{ data: { contract_number: string } }>(
    `/next-number?contract_type=${encodeURIComponent(contractType)}&year=${encodeURIComponent(String(year))}`,
  );
}

function toFormData(values: ContractFormValues) {
  const body = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (key === 'document') continue;
    body.append(key, String(value ?? ''));
  }
  if (values.document) body.append('document', values.document);
  return body;
}

export function createContract(values: ContractFormValues) {
  return request<{ message: string; data: { id: string; contract_number: string } }>('', {
    method: 'POST',
    body: toFormData(values),
  });
}

export function updateContract(id: string, values: ContractFormValues) {
  return request<{ message: string; data: { id: string; contract_number: string } }>(`/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: toFormData(values),
  });
}

export function contractDocumentUrl(id: string) {
  return `${API}/company-hrd/contracts/${encodeURIComponent(id)}/document`;
}

export function contractDocumentVersionUrl(contractId: string, documentId: string) {
  return `${API}/company-hrd/contracts/${encodeURIComponent(contractId)}/documents/${encodeURIComponent(documentId)}`;
}

export function manpowerSupportingDocumentUrl(manpowerId: string, documentId: string) {
  return `${API}/company/manpower/documents/${encodeURIComponent(manpowerId)}/${encodeURIComponent(documentId)}/file`;
}
