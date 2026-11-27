//=========================================================================
//
//=========================================================================
import { apiRequest } from '@/lib/api';
import type {
  CompanyRole,
  CompanyRoleListResponse,
  CreateTeamAccessPayload,
  PlacementType,
  TeamAccessGroup,
  TeamAccessListResponse,
  TeamAccessMenu,
  TeamAccessMenuResponse,
  TeamAccessUnitMenuGroup,
  UpdateTeamAccessPayload,
} from '../types/team-access.types';

function unwrap(value: any): any {
  return value?.data?.data ?? value?.data ?? value;
}

export async function getTeamAccess(token: string): Promise<TeamAccessListResponse> {
  const data = unwrap(await apiRequest<any>('/company-hrd/team/access', token));
  const groups: TeamAccessGroup[] = Array.isArray(data) ? data : Array.isArray(data?.groups) ? data.groups : [];
  const total = Number(data?.total ?? groups.reduce((sum, group) => sum + (group.members?.length ?? 0), 0));
  return { groups, total };
}

export async function getCompanyRoles(token: string): Promise<CompanyRoleListResponse> {
  const data = unwrap(await apiRequest<any>('/company-hrd/team/access/roles/company', token));
  const roles: CompanyRole[] = Array.isArray(data) ? data : Array.isArray(data?.roles) ? data.roles : [];
  return { roles, total: Number(data?.total ?? roles.length) };
}

export async function getAccessMenus(token: string, placementType: PlacementType, placementId?: string | null): Promise<TeamAccessMenuResponse> {
  // Company grants are account-level; each Unit menu grant carries its own unit_id.
  void placementType;
  void placementId;
  const data = unwrap(await apiRequest<any>('/company-hrd/team/access/menus/company', token));
  const menus: TeamAccessMenu[] = Array.isArray(data) ? data : Array.isArray(data?.menus) ? data.menus : [];
  const unit_groups: TeamAccessUnitMenuGroup[] = Array.isArray(data?.unit_groups)
    ? data.unit_groups.map((group: any) => ({
        unit_id: String(group.unit_id),
        unit_name: String(group.unit_name ?? 'Unit Usaha'),
        menus: Array.isArray(group.menus) ? group.menus as TeamAccessMenu[] : [],
      }))
    : [];
  return {
    menus,
    unit_groups,
    placement_type: 'company',
    placement_id: String(data?.placement_id ?? placementId ?? 'COMPANY'),
    placement_name: String(data?.placement_name ?? 'Company & Unit Usaha'),
  };
}

export async function createTeamAccess(token: string, payload: CreateTeamAccessPayload) {
  if (!payload.manpower_id || !payload.company_role_id) {
    throw new Error('Data karyawan dan role wajib dilengkapi.');
  }
  return unwrap(await apiRequest<any>('/company-hrd/team/access', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  }));
}

export async function updateTeamAccess(token: string, manpowerId: string, payload: UpdateTeamAccessPayload) {
  if (!manpowerId || !payload.company_role_id) throw new Error('Manpower dan role company wajib tersedia.');
  return unwrap(await apiRequest<any>(`/company-hrd/team/access/${encodeURIComponent(manpowerId)}`, token, {
    method: 'PATCH', body: JSON.stringify(payload),
  }));
}

export async function revokeTeamAccess(token: string, userId: string) {
  if (!userId) throw new Error('User ID tidak ditemukan.');
  return unwrap(await apiRequest<any>(`/company-hrd/team/access/${encodeURIComponent(userId)}`, token, { method: 'DELETE' }));
}

export async function toggleTeamAccess(token: string, userId: string) {
  if (!userId) throw new Error('User ID tidak ditemukan.');
  return unwrap(await apiRequest<any>(`/company-hrd/team/access/${encodeURIComponent(userId)}/toggle`, token, { method: 'PATCH' }));
}
