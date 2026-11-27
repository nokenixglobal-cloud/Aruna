//================================================
//apps\web\app\dashboard\_core\dashboard-access.ts
//================================================

type DashboardAccessUser = {
  role?: string | null;
  scope?: string | null;
  roles?: Array<{ name?: string | null; scope?: string | null }> | null;
};

type DashboardAccessMenu = {
  key?: string | null;
  label?: string | null;
  route?: string | null;
  children?: DashboardAccessMenu[] | null;
};

function normalize(value?: string | null) {
  return String(value ?? "").trim().toLowerCase();
}

export function isCompanyStaffUser(user: DashboardAccessUser | null | undefined) {
  if (!user) return false;
  return (user.roles?.some(
    (role) => normalize(role.name) === "staff" && normalize(role.scope) === "company",
  ) ?? false) || (normalize(user.role) === "staff" && normalize(user.scope) === "company");
}

export function isCompanyOwnerUser(user: DashboardAccessUser | null | undefined) {
  if (!user) return false;
  return (user.roles?.some(
    (role) => normalize(role.name) === "owner" && normalize(role.scope) === "company",
  ) ?? false) || (normalize(user.role) === "owner" && normalize(user.scope) === "company");
}

function isEmployeeMenu(menu: DashboardAccessMenu) {
  return normalize(menu.key).replace(/_/g, "-") === "employee"
    || normalize(menu.label) === "employee"
    || /\/employee(?:\/|$)/i.test(String(menu.route ?? ""));
}

export function hasCompanyWorkspaceAccess(menus: DashboardAccessMenu[]): boolean {
  return menus.some((menu) => {
    if (isEmployeeMenu(menu)) return false;

    const key = normalize(menu.key);
    const route = normalize(menu.route).replace(/\/$/, "");
    const isDashboardRoot = key === "dashboard" || route === "/dashboard" || route === "dashboard";

    if (!isDashboardRoot && Boolean(menu.route)) return true;
    return hasCompanyWorkspaceAccess(menu.children ?? []);
  });
}
