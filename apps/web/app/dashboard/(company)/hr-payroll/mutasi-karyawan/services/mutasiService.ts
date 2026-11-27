import type {
  MutasiCompanyOption,
  MutasiDetail,
  MutasiFormOptions,
  MutasiFormValues,
  MutasiJabatanOption,
  MutasiManpowerOption,
  MutasiPlacementOption,
  MutasiRecord,
} from "../types/mutasi";
import { unwrapPayload, unwrapRows } from "../utils/mutasi";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || "Permintaan mutasi gagal diproses.");
  }
  return payload as T;
}

async function fetchFormOptions(activeEmployeesOnly = true): Promise<MutasiFormOptions> {
  const [manpowerPayload, jabatanPayload, companyPayload] = await Promise.all([
    request<unknown>("/company-hrd/manpower"),
    request<unknown>("/company-hrd/jabatan"),
    request<unknown>("/core/company/me"),
  ]);

  const allManpower = unwrapRows<MutasiManpowerOption>(manpowerPayload);
  const manpower = activeEmployeesOnly
    ? allManpower.filter((row) => row.status === "approved" && row.employment_status !== "inactive")
    : allManpower;
  const jabatan = unwrapRows<MutasiJabatanOption>(jabatanPayload);
  const companyValue = unwrapPayload<unknown>(companyPayload) as Partial<MutasiCompanyOption> | null;
  const company: MutasiCompanyOption | null = companyValue
    ? {
        company_name: String(companyValue.company_name ?? "Company"),
        units: Array.isArray(companyValue.units) ? companyValue.units : [],
      }
    : null;

  return { manpower, jabatan, company };
}

export async function fetchMutasiList(): Promise<MutasiRecord[]> {
  const [mutasiPayload, options] = await Promise.all([
    request<unknown>("/company-hrd/mutasi"),
    fetchFormOptions(false),
  ]);
  const rows = unwrapRows<MutasiRecord>(mutasiPayload);
  const manpowerById = new Map(options.manpower.map((row) => [row.id, row]));
  const jabatanById = new Map(options.jabatan.map((row) => [row.id, row.name]));

  return rows.map((row) => {
    const employee = manpowerById.get(row.manpower_id);
    return {
      ...row,
      employee_name: employee?.nama || "Data karyawan tidak tersedia",
      old_position_name: employee?.jabatan_name || null,
      new_position_name: jabatanById.get(row.jabatan_id) || null,
      old_placement_name: employee?.penempatan_name || null,
      new_placement_name: row.unit_usaha_id
        ? options.company?.units.find((unit) => unit.unit_uuid === row.unit_usaha_id)?.unit_name || "Unit Usaha"
        : options.company?.company_name || "Kantor Pusat",
    };
  });
}

export function fetchMutasiFormOptions() {
  return fetchFormOptions();
}

export async function fetchMutasiPlacements(jabatanId: string): Promise<MutasiPlacementOption[]> {
  if (!jabatanId) return [];
  const payload = await request<unknown>(
    `/company-hrd/struktur-posisi/by-jabatan/${encodeURIComponent(jabatanId)}`,
  );
  return unwrapRows<MutasiPlacementOption>(payload);
}

export async function fetchMutasiDetail(id: string): Promise<MutasiDetail> {
  const payload = await request<unknown>(`/company-hrd/mutasi/${encodeURIComponent(id)}`);
  return unwrapPayload<MutasiDetail>(payload);
}

export async function createMutasi(values: MutasiFormValues) {
  const payload = {
    manpower_id: values.manpower_id,
    jabatan_id: values.jabatan_id,
    unit_usaha_id: values.unit_usaha_id && values.unit_usaha_id !== "__company__"
      ? values.unit_usaha_id
      : null,
    alasan: values.alasan.trim() || null,
  };
  return request<{ id: string; status: string; approval_required: boolean; message: string }>("/company-hrd/mutasi", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
