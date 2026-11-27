//======================================================================================
//apps\mobile\src\features\company\finance\settings\shared\types\category-types.types.ts
//======================================================================================
export type ManagedCategoryType = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  isActive: boolean;
  masterTypeId?: string | null;
};

export type ManagedCategory = {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  masterCategoryId?: string | null;
  types: ManagedCategoryType[];
};

export type CategoryDefaultStatus = {
  available: boolean;
  availableCategories: number;
  availableTypes: number;
};

export type CategoryTypeFormValues = { name: string; description: string; categoryId?: string };
export type CategoryTypeActionTarget = { entity: 'kategori' | 'jenis'; action: 'toggle' | 'delete'; id: string; nextStatus?: boolean; label: string };
