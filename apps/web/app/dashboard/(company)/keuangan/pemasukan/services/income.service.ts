import axios from "@/lib/axios";
import type { IncomeCategory, IncomeRecord, ManualIncomePayload } from "../types/income";

function unwrapList<T>(value: any): T[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.rows)) return value.rows;
  return [];
}

export async function getIncomeRecords(): Promise<IncomeRecord[]> {
  const response = await axios.get("/company/accounting/income-records");
  return unwrapList<IncomeRecord>(response.data);
}

export async function createManualIncome(payload: ManualIncomePayload) {
  return axios.post("/company/accounting/income-records", payload);
}

export async function getIncomeMasters() {
  const [accountsResponse, categoriesResponse, methodsResponse] = await Promise.all([
    axios.get("/company/accounting/cash-accounts"),
    axios.get("/company/accounting/income-categories"),
    axios.get("/company/accounting/payment-methods"),
  ]);

  const accounts = unwrapList<any>(accountsResponse.data)
    .filter((account) => account.is_active ?? account.isActive ?? true)
    .map((account) => ({
      value: String(account.id),
      label: String(account.account_name ?? account.accountName ?? "Akun Kas/Rekening"),
    }));

  const categories = unwrapList<IncomeCategory>(categoriesResponse.data)
    .filter((category) => category.is_active ?? category.isActive ?? true);

  const methods = unwrapList<any>(methodsResponse.data).map((method) => ({
    value: String(method.code ?? method.name ?? ""),
    label: String(method.name ?? method.code ?? "Metode pembayaran"),
  })).filter((method) => method.value);

  return { accounts, categories, methods };
}
