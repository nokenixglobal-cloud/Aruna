import axios from "@/lib/axios";
import type { CompanyBaseMenu, CompanyMenuConfig, CompanyType } from "../types/company-menu.types";

export async function getCompanyMenuSetup() {
  const [companyResponse, menuResponse, configResponse] = await Promise.all([
    axios.get("/master/company-types"),
    axios.get("/menus"),
    axios.get("/menu-company-type"),
  ]);

  const companyTypes = (companyResponse.data ?? []) as CompanyType[];
  const baseMenus = ((menuResponse.data ?? []) as CompanyBaseMenu[])
    .map((menu) => ({ ...menu, parent_id: menu.parent_id ?? null }))
    .sort((first, second) => first.order_number - second.order_number);
  const configRows = (configResponse.data ?? []) as Array<{ company_type_kode: string; nama: string }>;

  const configs = await Promise.all(configRows.map(async (row): Promise<CompanyMenuConfig> => {
    const response = await axios.get(`/menu-company-type/${encodeURIComponent(row.company_type_kode)}`);
    const rows = Array.isArray(response.data) ? response.data : [];
    const menuIds = rows.map((item: { menu_id?: unknown; menu?: { id?: unknown } }) => {
      if (typeof item.menu_id === "string") return item.menu_id;
      return typeof item.menu?.id === "string" ? item.menu.id : null;
    }).filter((id: unknown): id is string => typeof id === "string");
    return {
      company_type_kode: row.company_type_kode,
      nama: row.nama,
      menu_ids: [...new Set(menuIds)],
    };
  }));

  return { companyTypes, baseMenus, configs };
}

export async function saveCompanyMenuConfig(config: CompanyMenuConfig) {
  await axios.put(`/menu-company-type/${encodeURIComponent(config.company_type_kode)}`, {
    company_type_kode: config.company_type_kode,
    menu_ids: config.menu_ids,
  });
}

export async function getCompanyMenuConfigIds(companyKode: string): Promise<string[]> {
  const response = await axios.get(`/menu-company-type/${encodeURIComponent(companyKode)}`);
  const rows = Array.isArray(response.data) ? response.data : [];
  const ids = rows.map((item: { menu_id?: unknown; menu?: { id?: unknown } }) => {
    if (typeof item.menu_id === "string") return item.menu_id;
    return typeof item.menu?.id === "string" ? item.menu.id : null;
  }).filter((id: unknown): id is string => typeof id === "string");
  return [...new Set(ids)];
}

export async function clearCompanyMenuConfig(companyKode: string) {
  await axios.put(`/menu-company-type/${encodeURIComponent(companyKode)}`, {
    company_type_kode: companyKode,
    menu_ids: [],
  });
}
