import type { ApprovalConfig } from '../types/approval.types';

export type ApprovalConfigSection = {
  id: string;
  title: string;
  subtitle: string;
  scope: 'COMPANY' | 'UNIT';
  configs: ApprovalConfig[];
};

const menuId = (config: ApprovalConfig) => String(config.menu?.id || config.menu_id || '');
const menuLabel = (config: ApprovalConfig) => String(config.menu?.label || config.menu_label || config.menu_id);
const order = (config: ApprovalConfig) => Number(config.menu?.order_number ?? 0);

export function getApprovalConfigDepth(config: ApprovalConfig, siblings: ApprovalConfig[]): number {
  const byId = new Map(siblings.map((item) => [menuId(item), item]));
  let parentId = config.menu?.parent_id;
  let depth = 0;
  const seen = new Set<string>([menuId(config)]);
  while (parentId && byId.has(String(parentId)) && !seen.has(String(parentId))) {
    const parent = byId.get(String(parentId))!;
    seen.add(String(parentId));
    depth += 1;
    parentId = parent.menu?.parent_id;
  }
  return depth;
}

/** Group approval configuration into the same company-menu and business-unit scopes as web. */
export function buildApprovalConfigSections(configs: ApprovalConfig[]): ApprovalConfigSection[] {
  const valid = configs.filter((item) => menuId(item));
  const byId = new Map(valid.map((item) => [menuId(item), item]));
  const groups = new Map<string, ApprovalConfigSection>();

  const add = (id: string, title: string, subtitle: string, scope: 'COMPANY' | 'UNIT', item: ApprovalConfig) => {
    const current = groups.get(id) ?? { id, title, subtitle, scope, configs: [] };
    if (!current.configs.some((config) => menuId(config) === menuId(item))) current.configs.push(item);
    groups.set(id, current);
  };

  for (const item of valid) {
    const scope = String(item.menu_scope || 'COMPANY').toUpperCase();
    const inCompany = item.is_company_menu ?? scope === 'COMPANY';
    const inUnit = item.is_unit_menu ?? scope === 'UNIT';

    if (inCompany) {
      let root = item;
      let parentId = item.menu?.parent_id;
      const seen = new Set<string>([menuId(item)]);
      while (parentId && byId.has(String(parentId)) && !seen.has(String(parentId))) {
        const parent = byId.get(String(parentId))!;
        root = parent;
        seen.add(String(parentId));
        parentId = parent.menu?.parent_id;
      }
      const rootId = menuId(root);
      add(`company:${rootId}`, menuLabel(root), 'Cakupan menu company', 'COMPANY', item);
    }

    if (!inUnit) continue;
    const units = item.units ?? [];
    if (!units.length) add('unit:unassigned', 'Unit usaha', 'Cakupan menu unit usaha', 'UNIT', item);
    for (const unit of units) {
      add(`unit:${unit.unit_uuid}`, unit.unit_name || 'Unit usaha', unit.bidang_usaha_nama || 'Cakupan bidang usaha', 'UNIT', item);
    }
  }

  return [...groups.values()].map((group) => ({
    ...group,
    configs: group.configs.sort((a, b) => getApprovalConfigDepth(a, group.configs) - getApprovalConfigDepth(b, group.configs) || order(a) - order(b) || menuLabel(a).localeCompare(menuLabel(b))),
  })).sort((a, b) => a.scope.localeCompare(b.scope) || a.title.localeCompare(b.title));
}
