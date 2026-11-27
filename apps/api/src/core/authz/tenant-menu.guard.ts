import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { DataSource } from "typeorm";
import { TENANT_MENU_ROUTE } from "./tenant-menu.decorator";

@Injectable()
export class TenantMenuGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const configuredRoutes = this.reflector.getAllAndOverride<string | string[]>(TENANT_MENU_ROUTE, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!configuredRoutes || (Array.isArray(configuredRoutes) && !configuredRoutes.length)) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user?.id) return true;

    const params = request.params ?? {};
    const query = request.query ?? {};
    const body = request.body ?? {};
    const authenticatedTenantId = String(user.tenant_id ?? user.tenantId ?? user.tenant?.id ?? "").trim();
    const hasCompanyScope = String(user.scope ?? "").trim().toLowerCase() === "company"
      || (Array.isArray(user.roles) && user.roles.some((role: any) =>
        String(role?.scope ?? role?.scope_code ?? "").trim().toLowerCase() === "company",
      ));
    const hasUnitContext = Boolean(
      params.unitUuid || params.unit_uuid || query.unitUuid || query.unit_uuid || body.unit_uuid,
    );
    const hasExplicitCompanyContext = Boolean(
      params.companyId || params.company_id || query.company_id || body.company_id
      || params.mode === "company" || query.mode === "company" || body.mode === "company",
    );
    // A tenant account may also have a company/unit context. Only bypass the
    // tenant menu check when the authenticated role and request both indicate
    // that company context; an arbitrary unit_uuid parameter is not proof.
    if (hasCompanyScope && (hasExplicitCompanyContext || hasUnitContext)) return true;
    if (!authenticatedTenantId && (hasExplicitCompanyContext || hasUnitContext)) return true;

    const requestedTenantId = String(
      params.tenantId ?? params.tenant_id ?? params.contextUuid ?? params.context_uuid
      ?? query.tenantId ?? query.tenant_id ?? query.contextUuid ?? query.context_uuid
      ?? body.tenantId ?? body.tenant_id ?? body.contextUuid ?? body.context_uuid ?? "",
    ).trim();
    if (!authenticatedTenantId && !requestedTenantId) return true;
    if (!authenticatedTenantId || (requestedTenantId && requestedTenantId !== authenticatedTenantId)) {
      throw new ForbiddenException("Akses Tenant tidak valid.");
    }

    // Menu configuration commonly stores the route template literally
    // (for example `/dashboard/:contextUuid/products`). Match that form and
    // retain the concrete form for older records that stored a tenant ID.
    const menuRoutes = Array.from(new Set(
      (Array.isArray(configuredRoutes) ? configuredRoutes : [configuredRoutes])
        .flatMap((route) => [route, route.split(":contextUuid").join(authenticatedTenantId)])
        .map((route) => route.trim().replace(/\/+$/, ""))
        .filter(Boolean),
    ));
    const result = await this.dataSource.query(
      `SELECT 1
       FROM core.tenants tenant
       INNER JOIN core.menus menu
         ON regexp_replace(trim(coalesce(menu.route, '')), '/+$', '') = ANY($2::text[])
        AND menu.is_active = true
        AND menu.is_visible = true
       WHERE tenant.id = $1::uuid
         AND (
           EXISTS (
             SELECT 1 FROM core.menu_tenant mt WHERE mt.menu_id = menu.id
           )
           OR EXISTS (
             SELECT 1
             FROM core.menu_bidang_usaha mbu
             WHERE mbu.menu_id = menu.id
               AND mbu.bidang_usaha_id = tenant.bidang_usaha_id
           )
         )
       LIMIT 1`,
      [authenticatedTenantId, menuRoutes],
    );

    if (!result.length) {
      throw new ForbiddenException("Menu ini tidak diaktifkan untuk Tenant Anda.");
    }
    return true;
  }
}
