import { Inject, Injectable, type CallHandler, type ExecutionContext, type NestInterceptor } from "@nestjs/common";
import { Pool } from "pg";
import { catchError, from, mergeMap, throwError } from "rxjs";

@Injectable()
export class BusinessAuditLogInterceptor implements NestInterceptor {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const req = context.switchToHttp().getRequest<Record<string, any>>();
    const user = req.user as Record<string, any> | undefined;
    const method = String(req.method ?? "GET").toUpperCase();
    const route = String(req.originalUrl ?? req.url ?? "").split("?")[0].replace(/^\/api(?=\/)/, "");
    if (!user) return next.handle();
    if (
      !user.id || !["POST", "PUT", "PATCH", "DELETE"].includes(method) ||
      /^\/auth\/user(?:\/|$)/i.test(route) || /audit-logs/i.test(route)
    ) return next.handle();

    const primaryScope = String(user.scope ?? "").toUpperCase();
    const contexts = [
      { type: "COMPANY", id: user.company_id },
      { type: "TENANT", id: user.tenant_id ?? user.tenantId },
    ].filter((item) =>
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(item.id ?? "")) &&
      (!(["COMPANY", "TENANT"].includes(primaryScope)) || item.type === primaryScope),
    );
    if (!contexts.length) return next.handle();

    const write = async (status: number) => {
      await Promise.all(contexts.map(async (item) => {
        try {
          await this.db.query(
            `INSERT INTO security.business_audit_logs
              (context_type, context_id, actor_user_id, actor_name, action, route, object_id, http_status, ip_address, user_agent)
             VALUES ($1, $2::uuid, $3::uuid, $4, $5, $6, $7, $8, $9, $10)`,
            [item.type, item.id, user.id, String(user.nama ?? user.email ?? "Pengguna").slice(0, 255), method,
              route.slice(0, 2000), String(req.params?.id ?? req.params?.orderId ?? "").slice(0, 150) || null,
              status, String(req.ip ?? "").slice(0, 80) || null, String(req.headers?.["user-agent"] ?? "").slice(0, 1000) || null],
          );
        } catch {
          // Audit logging is best effort and must never block a business request.
        }
      }));
    };

    return next.handle().pipe(
      mergeMap((value) => from(write(200)).pipe(mergeMap(() => [value]))),
      catchError((error) => from(write(Number(error?.status ?? 500))).pipe(mergeMap(() => throwError(() => error)))),
    );
  }
}
