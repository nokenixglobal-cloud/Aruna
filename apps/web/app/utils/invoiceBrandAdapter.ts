//===================================================
// D:\aruna\apps\web\app\utils\invoiceBrandAdapter.ts
//===================================================

import { APP_UNITUSAHA } from "@/configs/unit-usaha";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const BASE_URL = API.replace("/api", "");

const ADMIN_LOGO = APP_UNITUSAHA.logo.startsWith("http")
  ? APP_UNITUSAHA.logo
  : `${BASE_URL}${APP_UNITUSAHA.logo}`;

export type InvoiceBrand = {
  businessName: string;
  address?: string;
  phone?: string;
  logo?: string;
};

/**
 * MASTER: ambil brand invoice (ADMIN / USER)
 */
export async function getInvoiceBrand(): Promise<InvoiceBrand> {
  try {
    const res = await fetch(`${API}/auth/user/me`, {
      credentials: "include",
      cache: "no-store",
    });

    const json = await res.json();
    const user = json.user ?? json;

    // ================= ADMIN =================
    if (user?.role === "admin") {
      return {
        businessName: APP_UNITUSAHA.name,
        address: APP_UNITUSAHA.address,
        phone: APP_UNITUSAHA.phone,
        logo: ADMIN_LOGO,
      };
    }

    // ================= USER =================
    const unit =
      user?.units?.find(
        (u: any) => u.id === user?.active_unit_id
      ) || user?.units?.[0];

    if (!unit) {
      return {
        businessName: APP_UNITUSAHA.name,
        address: APP_UNITUSAHA.address,
        phone: APP_UNITUSAHA.phone,
        logo: ADMIN_LOGO,
      };
    }

    return {
      businessName: unit.nama_unit,
      address: unit.alamat_unit,
      logo: unit.logo_unit
        ? `${BASE_URL}/uploads/logo-unit/${unit.logo_unit}`
        : ADMIN_LOGO,
    };
  } catch {
    // fallback TOTAL
    return {
      businessName: APP_UNITUSAHA.name,
      address: APP_UNITUSAHA.address,
      phone: APP_UNITUSAHA.phone,
      logo: ADMIN_LOGO,
    };
  }
}
