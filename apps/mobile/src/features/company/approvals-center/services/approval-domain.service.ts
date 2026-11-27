import { apiRequest } from '@/lib/api';

const DOMAIN_ENDPOINTS: Record<string, string> = {
  manpower: '/company-hrd/manpower',
  company_manpower: '/company-hrd/manpower',
  'company-manpower': '/company-hrd/manpower',
  'hr-payroll/manpower': '/company-hrd/manpower',
  jabatan: '/company-hrd/jabatan',
  'jabatan-struktur/jabatan': '/company-hrd/jabatan',
  company_mutasi: '/company-hrd/mutasi',
  'company-mutasi': '/company-hrd/mutasi',
  mutasi: '/company-hrd/mutasi',
  'mutasi-karyawan': '/company-hrd/mutasi',
  struktur_posisi: '/company-hrd/struktur-posisi',
  'struktur-posisi': '/company-hrd/struktur-posisi',
  'jabatan-struktur/struktur': '/company-hrd/struktur-posisi',
  employee_request: '/company-hrd/employee-requests',
  team_access: '/company-hrd/team/access/requests',
  'employee-request': '/company-hrd/employee-requests',
  'employee/requests': '/company-hrd/employee-requests',
  anggota_mutasi: '/koperasi/anggota-mutasi',
  'anggota-mutasi': '/koperasi/anggota-mutasi',
};

export async function fetchApprovalDomainData(token: string, entityType: string, entityId: string): Promise<Record<string, any> | null> {
  const endpoint = DOMAIN_ENDPOINTS[String(entityType || '').trim().toLowerCase()];
  if (!endpoint || !entityId) return null;
  const response = await apiRequest<any>(`${endpoint}/${encodeURIComponent(entityId)}`, token);
  const data = response?.data?.data ?? response?.data ?? response;
  return data && typeof data === 'object' ? data as Record<string, any> : null;
}
