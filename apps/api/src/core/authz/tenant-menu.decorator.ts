import { SetMetadata } from "@nestjs/common";

export const TENANT_MENU_ROUTE = "tenant-menu-route";

/** Frontend route that must be enabled for the authenticated Tenant. */
export const RequireTenantMenuRoute = (route: string | string[]) =>
  SetMetadata(TENANT_MENU_ROUTE, route);
