import axios from "@/lib/axios";
import type {
  CompanyType,
  CompanyTypePrice,
  PricingPayload,
} from "../types/pricing-company-types.types";

const PRICING_API = "/master/pricing-company-types";
const COMPANY_TYPE_API = "/master/company-types";

export async function getCompanyTypes(): Promise<CompanyType[]> {
  const response = await axios.get<CompanyType[]>(COMPANY_TYPE_API);
  return Array.isArray(response.data) ? response.data : [];
}

export async function getCompanyTypePrices(): Promise<CompanyTypePrice[]> {
  const response = await axios.get<CompanyTypePrice[]>(`${PRICING_API}/admin/list`);
  return Array.isArray(response.data) ? response.data : [];
}

export async function saveCompanyTypePrice(payload: PricingPayload): Promise<CompanyTypePrice> {
  const response = await axios.post<CompanyTypePrice>(PRICING_API, payload);
  return response.data;
}

export async function deleteCompanyTypePrice(id: string): Promise<void> {
  await axios.delete(`${PRICING_API}/${encodeURIComponent(id)}`);
}
