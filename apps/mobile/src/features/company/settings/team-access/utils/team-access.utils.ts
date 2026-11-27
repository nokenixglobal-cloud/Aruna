//================================================================================
//apps\mobile\src\features\company\settings\team-access\utils\team-access.utils.ts
//================================================================================
import type { CompanyRole, TeamAccessGroup, TeamAccessMember, TeamAccessMenu, TeamPermission } from '../types/team-access.types';

export function getApprovedGroups(groups: TeamAccessGroup[]): TeamAccessGroup[] {
  return groups.map((group) => {
    const members = group.members.filter((member) => String(member.manpower_status ?? '').trim().toLowerCase() === 'approved');
    return {
      ...group,
      members,
      total_members: members.length,
      total_with_access: members.filter((member) => member.has_access).length,
      total_without_access: members.filter((member) => !member.has_access).length,
    };
  }).filter((group) => group.members.length > 0);
}

export function getAssignedCompanyRole(roles: CompanyRole[], member: TeamAccessMember): CompanyRole | null {
  const exactJob = roles.find((role) => role.is_active && role.jabatan_id && role.jabatan_id === member.jabatan_id);
  if (exactJob) return exactJob;
  const jobName = member.jabatan_name?.trim().toLocaleLowerCase('id-ID');
  if (!jobName) return null;
  return roles.find((role) => role.is_active && role.name?.trim().toLocaleLowerCase('id-ID') === jobName) ?? null;
}

export function collectPermissionKeys(menu: TeamAccessMenu): string[] {
  const key = menu.selection_key ?? menu.permission_key;
  const keys = key ? [key] : [];
  for (const child of menu.children ?? []) keys.push(...collectPermissionKeys(child));
  return [...new Set(keys.filter(Boolean))];
}

export function filterMenuTreeByScope(menus: TeamAccessMenu[], scope: 'company' | 'unit'): TeamAccessMenu[] {
  return menus.flatMap((menu) => {
    const key = String(menu.key ?? '').trim().toLowerCase().replace(/_/g, '-');
    const label = String(menu.label ?? '').trim().toLowerCase();
    const route = String(menu.route ?? '').trim().toLowerCase();
    if (key === 'employee' || label === 'employee' || /(?:^|\/)employee(?:\/|$)/i.test(route)) return [];

    const children = filterMenuTreeByScope(menu.children ?? [], scope);
    const belongsToScope = menu.menu_scope === scope || menu.menu_scope === 'both' || (scope === 'company' && menu.menu_scope === 'base');
    if (!belongsToScope && children.length === 0) return [];

    return [{
      ...menu,
      permission_key: belongsToScope ? menu.permission_key : null,
      menu_scope: belongsToScope ? menu.menu_scope : scope,
      children,
    }];
  });
}

export function getSelectedPermissionKeys(permissions?: TeamPermission[]): string[] {
  return [...new Set((permissions ?? []).map((permission) => permission.feature_key).filter(Boolean))];
}

export function getAccessLabel(member: TeamAccessMember): string {
  if (!member.has_account) return 'Belum ada akun';
  if (member.status_aktif === 0) return 'Nonaktif';
  return member.has_employee_role && member.has_access ? 'Aktif' : 'Belum diatur';
}

export function formatJoinedDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

export function isPermissionChecked(menu: TeamAccessMenu, selected: Set<string>) {
  const keys = collectPermissionKeys(menu);
  const count = keys.filter((key) => selected.has(key)).length;
  return { checked: keys.length > 0 && count === keys.length, partial: count > 0 && count < keys.length, selected: count, total: keys.length };
}
