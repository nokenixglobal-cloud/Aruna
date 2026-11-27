//============================================================================================
//apps\web\app\dashboard\(company)\company-profile\kepemilikan\types\companyOwnership.types.ts
//============================================================================================
export interface CompanyOwner {
  id: string;
  name: string;
  nik?: string;
  npwp?: string;
  address?: string;
  ownershipPercentage?: number | null;
}

export interface CompanyOwnerForm {
  name: string;
  identityNumber: string;
  birthPlace: string;
  birthDate: string;
  address: string;
  npwp: string;
}

export const EMPTY_COMPANY_OWNER: CompanyOwnerForm = {
  name: '',
  identityNumber: '',
  birthPlace: '',
  birthDate: '',
  address: '',
  npwp: '',
};

export type CompanyOwnerFieldChange = <K extends keyof CompanyOwnerForm>(
  field: K,
  value: CompanyOwnerForm[K],
) => void;
