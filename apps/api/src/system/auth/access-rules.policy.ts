import { BadRequestException, ForbiddenException, InternalServerErrorException } from "@nestjs/common";
import type { Pool } from "pg";
import { isIP } from "node:net";
import type { Request } from "express";

export const SYSTEM_ACCESS_CONTEXT = "00000000-0000-0000-0000-000000000000";

export interface AccessRulePolicy {
  is_enabled: boolean;
  restricted_roles: string[];
  start_time: string | null;
  end_time: string | null;
  allow_mobile: boolean;
  allow_desktop: boolean;
  allowed_ips: string[];
}

export const DEFAULT_ACCESS_RULES: AccessRulePolicy = {
  is_enabled: false,
  restricted_roles: [],
  start_time: null,
  end_time: null,
  allow_mobile: true,
  allow_desktop: true,
  allowed_ips: [],
};

const validTime = (value: unknown) => typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export function normalizeAccessRulePolicy(input: Record<string, unknown>): AccessRulePolicy {
  const roleInput = Array.isArray(input.restricted_roles) ? input.restricted_roles : [];
  const restrictedRoles = Array.from(new Set(roleInput.map((value) => String(value).trim().toLowerCase()).filter(Boolean)));
  if (restrictedRoles.length > 100 || restrictedRoles.some((role) => role.length > 100)) {
    throw new BadRequestException("Pilihan role aturan akses tidak valid.");
  }

  const start = String(input.start_time ?? "").trim();
  const end = String(input.end_time ?? "").trim();
  if (Boolean(start) !== Boolean(end) || (start && (!validTime(start) || !validTime(end)))) {
    throw new BadRequestException("Waktu mulai dan akhir harus diisi berpasangan dengan format jam yang valid.");
  }

  const allowMobile = input.allow_mobile !== false;
  const allowDesktop = input.allow_desktop !== false;
  if (!allowMobile && !allowDesktop) throw new BadRequestException("Minimal satu jenis perangkat harus diizinkan.");

  const ipInput = Array.isArray(input.allowed_ips) ? input.allowed_ips : [];
  const allowedIps = Array.from(new Set(ipInput.map((value) => String(value).trim()).filter(Boolean)));
  if (allowedIps.length > 100 || allowedIps.some((ip) => isIP(ip) === 0)) {
    throw new BadRequestException("Daftar IP harus berisi alamat IPv4 atau IPv6 yang valid.");
  }

  return {
    is_enabled: input.is_enabled === true,
    restricted_roles: restrictedRoles,
    start_time: start || null,
    end_time: end || null,
    allow_mobile: allowMobile,
    allow_desktop: allowDesktop,
    allowed_ips: allowedIps,
  };
}

export async function enforceAccessRules(
  db: Pool,
  request: Request,
  scopeType: "SYSTEM" | "COMPANY" | "TENANT",
  contextId: string,
  roleNames: string[],
) {
  const path = String(request.originalUrl ?? request.url ?? "").split("?")[0].replace(/^\/api(?=\/)/i, "");
  const isRecoveryRoute = path === "/admin/settings/access-rules"
    || path === "/auth/user/business-security/access-rules"
    || path === "/auth/user/logout";
  if (isRecoveryRoute) return;

  let rows: Record<string, unknown>[];
  try {
    const result = await db.query(
      `SELECT is_enabled, restricted_roles, start_time::text, end_time::text,
              allow_mobile, allow_desktop, allowed_ips
       FROM security.access_rules WHERE scope_type = $1 AND context_id = $2::uuid LIMIT 1`,
      [scopeType, contextId],
    );
    rows = result.rows;
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    // Keep existing flows usable until the additive migration has been applied.
    // Other database errors must not silently disable configured access controls.
    if (code === "42P01" || code === "3F000") return;
    throw new InternalServerErrorException("Aturan akses gagal diperiksa. Silakan coba kembali.");
  }
  const row = rows[0] as unknown as AccessRulePolicy | undefined;
  if (!row?.is_enabled) return;
  const targets = (row.restricted_roles ?? []).map((value) => String(value).toLowerCase());
  if (scopeType === "SYSTEM" && roleNames.some((role) => role.toLowerCase() === "super_admin")) return;
  if (targets.length && !roleNames.some((role) => targets.includes(role.toLowerCase()))) return;

  const userAgent = String(request.headers["user-agent"] ?? "");
  const isMobile = /android|iphone|ipad|ipod|mobile/i.test(userAgent);
  if ((isMobile && !row.allow_mobile) || (!isMobile && !row.allow_desktop)) {
    throw new ForbiddenException("Akses dari jenis perangkat ini dibatasi oleh aturan keamanan.");
  }

  const currentIp = String(request.ip ?? request.socket?.remoteAddress ?? "").replace(/^::ffff:/i, "");
  const allowedIps = (row.allowed_ips ?? []).map((value) => String(value).replace(/^::ffff:/i, ""));
  if (allowedIps.length && !allowedIps.includes(currentIp)) {
    throw new ForbiddenException("Alamat IP perangkat ini tidak diizinkan oleh aturan keamanan.");
  }

  if (row.start_time && row.end_time) {
    const currentTime = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jayapura",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(new Date());
    const inWindow = row.start_time <= row.end_time
      ? currentTime >= row.start_time && currentTime <= row.end_time
      : currentTime >= row.start_time || currentTime <= row.end_time;
    if (!inWindow) throw new ForbiddenException("Akses saat ini berada di luar jam yang diizinkan.");
  }
}
