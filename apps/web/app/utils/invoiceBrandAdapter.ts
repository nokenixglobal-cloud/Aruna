//==========================================
// apps\web\app\utils\invoiceBrandAdapter.ts
//==========================================

import { getSystemIdentity } from "@/app/admin/master/identitas-system/services/system-identity.service";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const BASE_URL = API.replace(/\/api\/?$/, "");

export type InvoiceBrand = {
  businessName: string;
  address?: string;
  phone?: string;
  logo?: string;
};

function resolveLogoUrl(
  value: string | null | undefined,
  uploadPath?: string,
): string | undefined {
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("/")) return `${BASE_URL}${value}`;
  return uploadPath ? `${BASE_URL}${uploadPath}${value}` : `${BASE_URL}/${value}`;
}

async function getSystemInvoiceBrand(): Promise<InvoiceBrand | null> {
  try {
    const identity = await getSystemIdentity();
    if (!identity) return null;

    return {
      businessName: identity.name || "",
      address: identity.alamat || undefined,
      phone: identity.telepon || undefined,
      logo: resolveLogoUrl(identity.logo_url),
    };
  } catch {
    return null;
  }
}

/** Ambil branding invoice dari unit aktif atau identitas system. */
export async function getInvoiceBrand(): Promise<InvoiceBrand | null> {
  try {
    const res = await fetch(`${API}/auth/user/me`, {
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) return getSystemInvoiceBrand();

    const json = await res.json();
    const user = json?.user ?? json;

    if (user?.role === "admin") {
      return getSystemInvoiceBrand();
    }

    const unit =
      user?.units?.find(
        (item: any) => item.id === user?.active_unit_id,
      ) || user?.units?.[0];

    if (!unit) return getSystemInvoiceBrand();

    const unitLogo = resolveLogoUrl(
      unit.logo_unit,
      "/uploads/logo-unit/",
    );
    const systemBrand = unitLogo ? null : await getSystemInvoiceBrand();

    return {
      businessName: unit.nama_unit || "",
      address: unit.alamat_unit || undefined,
      logo: unitLogo || systemBrand?.logo,
    };
  } catch {
    return getSystemInvoiceBrand();
  }
}