//========================================================================
//apps\mobile\src\features\dashboard\services\dashboard-sidebar.service.ts
//========================================================================
import { apiRequest } from '@/lib/api';
import type { CompanyUnit } from '@/lib/api';

export type DashboardMenuItem = {
  id: string | number;
  key?: string;
  label?: string;
  name?: string;
  route?: string | null;
  icon?: string | null;
  description?: string | null;
  desc?: string | null;
  level?: number;
  parent_id?: string | number | null;
  order_number?: number | null;
  group_name?: string | null;
  menu_scope?: string | null;
  is_visible?: boolean;
  is_active?: boolean;
  children?: DashboardMenuItem[];
};

export function hasCompanyWorkspaceAccess(menus: DashboardMenuItem[]): boolean {
  return menus.some((menu) => {
    const key = String(menu.key ?? '').trim().toLowerCase().replace(/_/g, '-');
    const label = String(menu.label ?? '').trim().toLowerCase();
    const route = String(menu.route ?? '').trim().toLowerCase().replace(/\/$/, '');
    if (key === 'employee' || label === 'employee' || /\/employee(?:\/|$)/i.test(route)) return false;

    const isDashboard = key === 'dashboard' || route === '/dashboard' || route === 'dashboard';
    if (!isDashboard && Boolean(menu.route)) return true;
    return hasCompanyWorkspaceAccess(menu.children ?? []);
  });
}

function unwrapList(value: any): any[] {
  const candidates = [
    value,
    value?.data,
    value?.data?.data,
    value?.companyMenus,
    value?.data?.companyMenus,
    value?.data?.data?.companyMenus,
    value?.menus,
    value?.data?.menus,
    value?.data?.data?.menus,
  ];
  for (const payload of candidates) {
    if (Array.isArray(payload)) return payload;
  }
  return [];
}

function isVisible(menu: DashboardMenuItem) {
  return menu.is_visible !== false && menu.is_active !== false;
}

export async function fetchCompanyDashboardMenus(token: string): Promise<DashboardMenuItem[]> {
  const response = await apiRequest<any>('/menus/sidebar', token);
  const all = unwrapList(response) as DashboardMenuItem[];
  // Follow the web sidebar: root menus are determined by parent_id. The API
  // can return a nonzero `level` for a root item, so filtering by level hides
  // valid company navigation entries on mobile.
  return all
    .filter((menu) => isVisible(menu) && (menu.parent_id == null || menu.parent_id === ''))
    .sort((a, b) => Number(a.order_number ?? 0) - Number(b.order_number ?? 0));
}

export async function fetchSidebarCompanyUnits(token: string): Promise<CompanyUnit[]> {
  const response = await apiRequest<any>("/menus/sidebar/units", token);
  return unwrapList(response) as CompanyUnit[];
}

export async function fetchUnitDashboardMenus(token: string, unitUuid: string): Promise<DashboardMenuItem[]> {
  const response = await apiRequest<any>(`/menus/sidebar/${encodeURIComponent(unitUuid)}/unit`, token);
  const menus = unwrapList(response) as DashboardMenuItem[];
  return menus
    .filter(isVisible)
    .sort((a, b) => Number(a.order_number ?? 0) - Number(b.order_number ?? 0));
}

export async function fetchTenantDashboardMenus(token: string, tenantUuid: string): Promise<DashboardMenuItem[]> {
  if (!tenantUuid) return [];

  // Same source as the Web Tenant sidebar: the authenticated API returns the
  // Tenant-global menu plus menus configured for this Tenant's business field.
  // It also validates that tenantUuid belongs to the current session.
  const response = await apiRequest<any>(`/menus/sidebar/tenant/${encodeURIComponent(tenantUuid)}`, token);
  return normalizeTenantMenuTree(unwrapList(response) as DashboardMenuItem[]);
}

function normalizeTenantMenuTree(menus: DashboardMenuItem[]): DashboardMenuItem[] {
  const flattened: DashboardMenuItem[] = [];
  const visited = new Set<string>();
  const flatten = (items: DashboardMenuItem[]) => {
    for (const item of items) {
      const id = String(item.id ?? '').trim();
      if (!visited.has(id)) {
        visited.add(id);
        flattened.push({ ...item, children: [] });
      }
      if (item.children?.length) flatten(item.children);
    }
  };
  flatten(menus);
  const visible = flattened.filter(isVisible);
  const byParent = new Map<string, DashboardMenuItem[]>();
  for (const item of visible) {
    const parentId = String(item.parent_id ?? '').trim();
    const siblings = byParent.get(parentId) ?? [];
    siblings.push(item);
    byParent.set(parentId, siblings);
  }
  const sortByLabel = (items: DashboardMenuItem[]) => [...items].sort((a, b) => {
    const labelOrder = String(a.label ?? a.name ?? '').localeCompare(String(b.label ?? b.name ?? ''), 'id', { sensitivity: 'base' });
    return labelOrder || String(a.id).localeCompare(String(b.id));
  });
  const buildChildren = (parentId: string, ancestors: Set<string>): DashboardMenuItem[] => {
    if (ancestors.has(parentId)) return [];
    const nextAncestors = new Set(ancestors).add(parentId);
    return sortByLabel(byParent.get(parentId) ?? []).map((item) => ({
      ...item,
      children: buildChildren(String(item.id), nextAncestors),
    }));
  };
  const roots = visible.filter((item) => {
    const parentId = String(item.parent_id ?? '').trim();
    return !parentId || parentId === '0';
  });
  return sortByLabel(roots).map((item) => ({
    ...item,
    children: buildChildren(String(item.id), new Set<string>()),
  }));
}
