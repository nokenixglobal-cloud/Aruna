//==================================================================
//apps\mobile\src\features\rfq-center\services\rfq-center.service.ts
//==================================================================
import { apiRequest } from '@/lib/api';
import type { RFQCenterData, RFQRecord } from '../types/rfq-center.types';

export type RFQApiMode = 'COMPANY' | 'TENANT';

function unwrapRows(value: any): RFQRecord[] {
  const candidates = [value, value?.data, value?.data?.data, value?.items, value?.data?.items, value?.rfqs, value?.data?.rfqs, value?.executions, value?.data?.executions];
  return candidates.find(Array.isArray) ?? [];
}

async function fetchAllPages(token: string, path: string): Promise<RFQRecord[]> {
  const first = await apiRequest<any>(`${path}?limit=100&page=1`, token);
  const firstRows = unwrapRows(first);
  const pagination = first?.pagination ?? first?.data?.pagination;
  const totalPages = Math.max(1, Number(pagination?.totalPages ?? pagination?.total_pages ?? 1));
  if (totalPages <= 1) return firstRows;
  const rest = await Promise.all(Array.from({ length: totalPages - 1 }, (_, index) => apiRequest<any>(`${path}?limit=100&page=${index + 2}`, token)));
  return [...firstRows, ...rest.flatMap(unwrapRows)];
}

const apiModePath = (mode: RFQApiMode) => mode.toLowerCase();

export async function fetchManagedRFQs(token: string, mode: RFQApiMode = 'COMPANY') {
  return fetchAllPages(token, `/marketplace/rfqs/${apiModePath(mode)}/mine`);
}

export async function fetchRFQParticipations(token: string, mode: RFQApiMode = 'COMPANY') {
  return fetchAllPages(token, `/marketplace/rfqs/${apiModePath(mode)}/my-rfqs`);
}

export async function fetchRFQNegotiations(token: string, mode: RFQApiMode = 'COMPANY') {
  const response = await apiRequest<any>(`/marketplace/rfqs/${apiModePath(mode)}/negotiations`, token);
  return unwrapRows(response);
}

export async function fetchRFQExecutions(token: string, mode: RFQApiMode = 'COMPANY') {
  const response = await apiRequest<any>(`/marketplace/rfqs/${apiModePath(mode)}/executions`, token);
  return unwrapRows(response);
}

export async function fetchRFQCenterData(token: string, mode: RFQApiMode = 'COMPANY'): Promise<RFQCenterData> {
  const [rfqResult, negotiationResult, executionResult] = await Promise.allSettled([
    fetchManagedRFQs(token, mode),
    fetchRFQNegotiations(token, mode),
    fetchRFQExecutions(token, mode),
  ]);

  const warnings: string[] = [];
  const rfqs = rfqResult.status === 'fulfilled'
    ? rfqResult.value
    : (warnings.push('Ringkasan RFQ belum dapat dimuat.'), []);
  const negotiations = negotiationResult.status === 'fulfilled'
    ? negotiationResult.value
    : (warnings.push('Ringkasan negosiasi belum dapat dimuat.'), []);
  const executions = executionResult.status === 'fulfilled'
    ? executionResult.value
    : (warnings.push('Ringkasan pelaksanaan belum dapat dimuat.'), []);

  return {
    rfqs,
    participations: [],
    incoming: rfqs.filter((item) => Number(item.offer_count ?? 0) > 0),
    negotiations,
    executions,
    warnings,
  };
}
