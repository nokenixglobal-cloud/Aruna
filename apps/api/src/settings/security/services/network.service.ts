//====================================================================
// apps\api\src\settings\security\services\network.service.ts
//====================================================================

import {
  Injectable,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";

import {
  CreateIPDto,
  DeleteIPDto,
  CheckIPDto,
} from "../dto/network.dto";

// ===========================================================
// Fungsi internal pengganti ip-range-check
// ===========================================================

function ipToLong(ip: string) {
  return ip
    .split(".")
    .reduce(
      (acc, v) =>
        (acc << 8) + Number(v),
      0,
    );
}

function ipRangeCheck(
  ip: string,
  range: string,
) {
  // CIDR format
  // Contoh: 192.168.1.0/24

  if (range.includes("/")) {
    const [subnet, bits] =
      range.split("/");

    const mask =
      ~(
        2 ** (32 - Number(bits)) -
        1
      );

    const ipNum =
      ipToLong(ip);

    const subnetNum =
      ipToLong(subnet);

    return (
      (ipNum & mask) ===
      (subnetNum & mask)
    );
  }

  // Format IP tunggal
  // Contoh: 192.168.1.13

  return ip === range;
}

@Injectable()
export class NetworkService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  // ===========================================================
  // WHITELIST CRUD
  // ===========================================================

  async addWhitelist(
    dto: CreateIPDto,
  ) {
    const res =
      await this.pool.query(
        `
        INSERT INTO ip_whitelist
          (ip_range)
        VALUES
          ($1)
        RETURNING *
        `,
        [dto.ip_range],
      );

    return res.rows[0];
  }

  async getWhitelist() {
    const res =
      await this.pool.query(
        `
        SELECT *
        FROM ip_whitelist
        ORDER BY id DESC
        `,
      );

    return res.rows;
  }

  async deleteWhitelist(
    dto: DeleteIPDto,
  ) {
    await this.pool.query(
      `
      DELETE FROM ip_whitelist
      WHERE id = $1
      `,
      [dto.id],
    );

    return {
      removed: true,
    };
  }

  // ===========================================================
  // BLACKLIST CRUD
  // ===========================================================

  async addBlacklist(
    dto: CreateIPDto,
  ) {
    const res =
      await this.pool.query(
        `
        INSERT INTO ip_blacklist
          (ip_range)
        VALUES
          ($1)
        RETURNING *
        `,
        [dto.ip_range],
      );

    return res.rows[0];
  }

  async getBlacklist() {
    const res =
      await this.pool.query(
        `
        SELECT *
        FROM ip_blacklist
        ORDER BY id DESC
        `,
      );

    return res.rows;
  }

  async deleteBlacklist(
    dto: DeleteIPDto,
  ) {
    await this.pool.query(
      `
      DELETE FROM ip_blacklist
      WHERE id = $1
      `,
      [dto.id],
    );

    return {
      removed: true,
    };
  }

  // ===========================================================
  // CHECKING
  // Whitelist > Blacklist
  // ===========================================================

  async checkIP(
    dto: CheckIPDto,
  ) {
    const ip = dto.ip;

    // Ambil rules

    const whitelist =
      await this.getWhitelist();

    const blacklist =
      await this.getBlacklist();

    // =========================================================
    // #1 — WHITELIST
    // Jika whitelist tersedia,
    // hanya IP yang masuk whitelist yang diperbolehkan.
    // =========================================================

    if (whitelist.length > 0) {
      const allowed =
        whitelist.some((w) =>
          ipRangeCheck(
            ip,
            w.ip_range,
          ),
        );

      if (!allowed) {
        return {
          allowed: false,
          reason:
            "NOT_IN_WHITELIST",
        };
      }
    }

    // =========================================================
    // #2 — BLACKLIST
    // =========================================================

    const blocked =
      blacklist.some((b) =>
        ipRangeCheck(
          ip,
          b.ip_range,
        ),
      );

    if (blocked) {
      return {
        allowed: false,
        reason: "BLACKLISTED",
      };
    }

    return {
      allowed: true,
    };
  }
}