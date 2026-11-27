//==============================================================================
//apps\mobile\src\features\tenant-unit\configuration\brands\types\brand.types.ts
//==============================================================================
export type BrandMode = 'TENANT' | 'UNIT';

export type BrandScope = {
  mode: BrandMode;
  contextUuid: string;
  contextName: string;
};

export type BrandRecord = {
  id: string;
  name: string;
  kode: string;
  description: string;
  isActive: boolean;
  isCustom: boolean;
  isDefault: boolean;
  masterBrandId: string | null;
  raw: Record<string, unknown>;
};

export type BrandDraft = Pick<BrandRecord, 'name' | 'kode' | 'description'>;
