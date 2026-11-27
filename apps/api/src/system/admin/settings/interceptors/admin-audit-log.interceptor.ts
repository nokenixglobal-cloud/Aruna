import { Inject, Injectable, type CallHandler, type ExecutionContext, type NestInterceptor } from "@nestjs/common";
import { Pool } from "pg";
import { catchError, from, mergeMap, throwError } from "rxjs";

@Injectable()
export class AdminAuditLogInterceptor implements NestInterceptor {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const req = context.switchToHttp().getRequest<Record<string, any>>();
    const method = String(req.method ?? "GET").toUpperCase();
    const route = String(req.originalUrl ?? req.url ?? "").split("?")[0].replace(/^\/api(?=\/)/, "");
    const user = req.user as Record<string, unknown> | undefined;
    const shouldLog = Boolean(
      user && String(user.scope ?? "").toLowerCase() === "system" &&
      ["POST", "PUT", "PATCH", "DELETE"].includes(method) &&
      (/^\/admin\//i.test(route) || /^\/approvals\//i.test(route)) &&
      !/^\/admin\/notifications\/read$/i.test(route),
    );
    if (!shouldLog) return next.handle();

    const write = async (status: number) => {
      try {
        await this.db.query(
          `INSERT INTO system.admin_audit_logs
             (actor_user_id, actor_name, action, route, object_id, scope_level,
              province_id, kabupaten_id, http_status, ip_address, user_agent)
           VALUES ($1::uuid, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            user?.id ?? null,
            String(user?.nama ?? user?.email ?? user?.id ?? "Administrator"),
            method,
            route.slice(0, 2000),
            String(req.params?.id ?? req.params?.requestId ?? "").slice(0, 150) || null,
            String(user?.admin_scope_level ?? "UNASSIGNED"),
            user?.admin_province_id ?? user?.province_id ?? null,
            user?.admin_kabupaten_id ?? null,
            status,
            String(req.ip ?? "").slice(0, 80) || null,
            String(req.headers?.["user-agent"] ?? "").slice(0, 1000) || null,
          ],
        );
      } catch {
        // Audit persistence must not break the business operation response.
      }
    };

    return next.handle().pipe(
      mergeMap((value) => from(write(200)).pipe(mergeMap(() => [value]))),
      catchError((error) => from(write(Number(error?.status ?? 500))).pipe(mergeMap(() => throwError(() => error)))),
    );
  }
}
