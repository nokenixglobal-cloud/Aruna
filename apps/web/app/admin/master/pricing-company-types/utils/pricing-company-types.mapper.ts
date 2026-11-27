import type {
  CompanyType,
  CompanyTypePrice,
  CompanyTypePricingRow,
} from "../types/pricing-company-types.types";

export function buildCompanyTypePricingRows(
  companyTypes: CompanyType[],
  prices: CompanyTypePrice[],
): CompanyTypePricingRow[] {
  return companyTypes.map((companyType) => {
    const monthly = prices.find((price) => price.company_type_id === companyType.id && price.billing_cycle === "MONTHLY");
    const yearly = prices.find((price) => price.company_type_id === companyType.id && price.billing_cycle === "YEARLY");

    return {
      companyTypeId: companyType.id,
      kode: companyType.kode,
      nama: companyType.nama,
      description: companyType.description,
      isActive: companyType.is_active,
      monthlyId: monthly?.id,
      yearlyId: yearly?.id,
      monthlyPrice: monthly?.price,
      yearlyPrice: yearly?.price,
    };
  });
}
