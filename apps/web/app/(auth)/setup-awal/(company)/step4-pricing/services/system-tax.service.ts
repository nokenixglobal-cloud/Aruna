export type SetupSystemTax = {
  id: string;
  code: string;
  category: "PPN";
  type: string;
  name: string;
  rate: number;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export async function getSetupSystemTaxes(): Promise<SetupSystemTax[]> {
  const response = await fetch(`${API_URL}/system/setup-awal/taxes`, {
    credentials: "include",
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message || "Tarif pajak System belum dapat dimuat.");
  }

  const rows = Array.isArray(payload) ? payload : payload?.data;
  if (!Array.isArray(rows)) return [];

  return rows
    .filter((row: any) => row?.category === "PPN" && Number.isFinite(Number(row?.rate)) && Number(row.rate) >= 0)
    .map((row: any) => ({
      id: String(row.id),
      code: String(row.code ?? ""),
      category: "PPN" as const,
      type: String(row.type ?? ""),
      name: String(row.name ?? "PPN"),
      rate: Number(row.rate),
    }));
}
