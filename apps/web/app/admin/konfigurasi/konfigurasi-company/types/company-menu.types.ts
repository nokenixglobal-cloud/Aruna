export type CompanyType = { id: string; kode: string; nama: string };

export type CompanyBaseMenu = {
  id: string;
  label: string;
  key: string;
  icon?: string | null;
  order_number: number;
  level: number;
  parent_id: string | null;
  is_base_menu: boolean;
};

export type CompanyMenuConfig = {
  company_type_kode: string;
  nama: string;
  menu_ids: string[];
};

export type CompanyMenuConfirmAction =
  | { type: "save" }
  | { type: "delete"; companyKode: string }
  | null;

export type CompanyMenusState = {
  loading: boolean;
  saving: boolean;
  errorMessage: string;
  companyTypes: CompanyType[];
  baseMenus: CompanyBaseMenu[];
  configs: CompanyMenuConfig[];
  openCompany: Record<string, boolean>;
  confirmOpen: boolean;
  confirmAction: CompanyMenuConfirmAction;
  isDirty: boolean;
  availableCompanies: CompanyType[];
  configuredCount: number;
  totalAssignments: number;
  toggleCompany: (companyKode: string) => void;
  addCompany: (companyKode: string) => void;
  toggleMenu: (companyKode: string, menuId: string, checked: boolean) => void;
  requestSave: () => void;
  requestDelete: (companyKode: string) => void;
  cancelConfirm: () => void;
  confirm: () => Promise<void>;
};
