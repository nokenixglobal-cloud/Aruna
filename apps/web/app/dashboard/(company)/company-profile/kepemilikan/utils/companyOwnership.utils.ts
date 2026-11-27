//============================================================================================
//apps\web\app\dashboard\(company)\company-profile\kepemilikan\utils\companyOwnership.utils.ts
//============================================================================================
import type { CompanyOwnerForm } from '../types/companyOwnership.types';

export function isCompanyOwnerFormComplete(form: CompanyOwnerForm) {
  return Boolean(form.name.trim() && /^\d{16}$/.test(form.identityNumber) && form.birthDate && (!form.npwp.trim() || /^\d{16}$/.test(form.npwp)));
}
