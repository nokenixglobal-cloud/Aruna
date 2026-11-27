export type ProductConfigurationScope = {
  contextUuid: string;
  contextName: string;
  mode: 'TENANT' | 'UNIT';
  companyId?: string | null;
};

export type ProductCategoryRecord = {
  id: string;
  name: string;
  code: string;
  description: string;
  icon: string;
  isActive: boolean;
  isCustom: boolean;
  masterCategoryId: string | null;
  sortOrder: number;
};

export type ProductTypeRecord = {
  id: string;
  categoryConfigurationId: string;
  name: string;
  code: string;
  description: string;
  icon: string;
  isActive: boolean;
  isCustom: boolean;
  masterTypeId: string | null;
  sortOrder: number;
};

export type ProductConfigurationDraft = { name: string; code: string; icon: string; description: string };
export type ProductConfigurationAction = { kind: 'category' | 'type'; action: 'toggle' | 'delete'; category: ProductCategoryRecord; type?: ProductTypeRecord };
