//=======================================================================================
//apps\web\shared\base-features\rfq-center\rfq-marketplace\utils\rfq-marketplace.utils.ts
//=======================================================================================

export const dateLabel = (value: unknown) => value
  ? new Date(String(value)).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
  : "—";

export const moneyLabel = (value: unknown) => value == null
  ? "Tidak dicantumkan"
  : new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value));

export const fileHref = (value: string) => {
  if (/^https?:\/\//i.test(value)) return value;
  const apiOrigin = String(process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/api\/?$/, "");
  return `${apiOrigin}${value.startsWith("/") ? value : `/${value}`}`;
};

export const ownerLogoHref = (value: unknown, ownerType: unknown) => {
  const path = String(value ?? "").trim();
  if (!path) return "";
  if (/^https?:\/\//i.test(path) || path.startsWith("/")) return fileHref(path);
  return fileHref(`/uploads/${ownerType === "TENANT" ? "tenants-logo" : "company-logo"}/${path}`);
};

export const unitLogoHref = (value: unknown) => {
  const path = String(value ?? "").trim();
  if (!path) return "";
  if (/^https?:\/\//i.test(path) || path.startsWith("/")) return fileHref(path);
  return fileHref(`/uploads/unit-logo/${path}`);
};

type RFQAccessUser = {
  company_id?: string | null;
  tenant_id?: string | null;
  roles?: Array<{ name?: string | null; scope?: string | null; scope_code?: string | null; source?: string | null; company_id?: string | null }>;
};

export const hasRFQModeAccess = (user: RFQAccessUser | null | undefined, mode: "COMPANY" | "TENANT") => {
  const requiredRole = mode === "COMPANY" ? "owner" : "seller";
  const contextId = mode === "COMPANY" ? user?.company_id : user?.tenant_id;
  if (!contextId) return false;
  return (user?.roles ?? []).some((role) => {
    const scopeCode = String(role.scope_code ?? role.scope ?? "").trim().toUpperCase();
    const sameCompany = mode !== "COMPANY" || role.source !== "company" || String(role.company_id ?? "") === String(user?.company_id ?? "");
    return sameCompany && scopeCode === mode && String(role.name ?? "").trim().toLowerCase() === requiredRole;
  });
};

export const hasRFQMarketplaceAccess = (user: RFQAccessUser | null | undefined) =>
  hasRFQModeAccess(user, "COMPANY") || hasRFQModeAccess(user, "TENANT");
