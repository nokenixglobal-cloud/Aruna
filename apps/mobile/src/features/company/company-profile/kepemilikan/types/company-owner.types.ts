//=========================================================================================
//apps\mobile\src\features\company\company-profile\kepemilikan\types\company-owner.types.ts
//=========================================================================================
export type CompanyOwner = { id: string; name: string; nik?: string | null; npwp?: string | null; address?: string | null; birth_place?: string | null; birth_date?: string | null };
export type CompanyOwnerForm = { name: string; identityNumber: string; npwp: string; birthPlace: string; birthDate: string; address: string };
export const EMPTY_COMPANY_OWNER: CompanyOwnerForm = { name: '', identityNumber: '', npwp: '', birthPlace: '', birthDate: '', address: '' };
