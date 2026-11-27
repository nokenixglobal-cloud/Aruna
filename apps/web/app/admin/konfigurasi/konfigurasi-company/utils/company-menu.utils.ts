import type { CompanyMenuConfig } from "../types/company-menu.types";

export function areCompanyMenuConfigsEqual(first: CompanyMenuConfig[], second: CompanyMenuConfig[]) {
  if (first.length !== second.length) return false;
  const baseline = new Map(second.map((config) => [config.company_type_kode, new Set(config.menu_ids)]));
  return first.every((config) => {
    const previous = baseline.get(config.company_type_kode);
    const currentIds = new Set(config.menu_ids);
    return Boolean(previous && previous.size === currentIds.size && [...currentIds].every((id) => previous.has(id)));
  });
}

export function isCompanyMenuConfigDirty(config: CompanyMenuConfig, baseline: CompanyMenuConfig[]) {
  const previous = baseline.find((item) => item.company_type_kode === config.company_type_kode);
  if (!previous) return true;
  const currentIds = new Set(config.menu_ids);
  const previousIds = new Set(previous.menu_ids);
  return currentIds.size !== previousIds.size || [...currentIds].some((id) => !previousIds.has(id));
}
