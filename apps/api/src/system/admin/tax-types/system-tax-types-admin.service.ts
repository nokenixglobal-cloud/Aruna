import { ConflictException, Inject, Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { Pool } from "pg";
import { CreateSystemTaxTypeDto, UpdateSystemTaxTypeDto } from "./system-tax-types-admin.dto";

@Injectable()
export class SystemTaxTypesAdminService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  private async getSystemCompanyId(): Promise<string> {
    const result = await this.db.query(
      `SELECT id FROM system.system_company ORDER BY created_at ASC LIMIT 1`,
    );
    const companyId = result.rows[0]?.id;
    if (!companyId) throw new NotFoundException("Identitas Company System belum tersedia.");
    return String(companyId);
  }

  async list() {
    const companyId = await this.getSystemCompanyId();
    const result = await this.db.query(
      `SELECT id, code, category, type, name, rate, description, is_active, created_at, updated_at
       FROM system.tax_types
       WHERE system_company_id = $1::uuid
       ORDER BY category ASC, name ASC`,
      [companyId],
    );
    return result.rows;
  }

  async create(dto: CreateSystemTaxTypeDto) {
    const companyId = await this.getSystemCompanyId();
    const existing = await this.db.query(
      `SELECT id FROM system.tax_types WHERE system_company_id = $1::uuid AND code = $2 LIMIT 1`,
      [companyId, dto.code.trim()],
    );
    if (existing.rowCount) throw new ConflictException("Kode pajak sudah digunakan di Company System.");

    try {
      const result = await this.db.query(
        `INSERT INTO system.tax_types (system_company_id, code, category, type, name, rate, description, is_active)
         VALUES ($1::uuid, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, code, category, type, name, rate, description, is_active, created_at, updated_at`,
        [companyId, dto.code.trim(), dto.category, dto.type.trim(), dto.name.trim(), dto.rate, dto.description?.trim() || null, dto.is_active ?? true],
      );
      return result.rows[0];
    } catch (error: any) {
      if (error?.code === "23505") throw new ConflictException("Kode pajak sudah digunakan di Company System.");
      throw error;
    }
  }

  async update(id: string, dto: UpdateSystemTaxTypeDto) {
    const companyId = await this.getSystemCompanyId();
    if (dto.code !== undefined) {
      const existing = await this.db.query(
        `SELECT id FROM system.tax_types WHERE system_company_id = $1::uuid AND code = $2 AND id <> $3::uuid LIMIT 1`,
        [companyId, dto.code.trim(), id],
      );
      if (existing.rowCount) throw new ConflictException("Kode pajak sudah digunakan di Company System.");
    }

    try {
      const result = await this.db.query(
        `UPDATE system.tax_types SET
           code = COALESCE($2, code),
           category = COALESCE($3, category),
           type = COALESCE($4, type),
           name = COALESCE($5, name),
           rate = COALESCE($6, rate),
           description = CASE WHEN $7::boolean THEN $8::text ELSE description END,
           is_active = COALESCE($9, is_active),
           updated_at = NOW()
         WHERE id = $1::uuid AND system_company_id = $10::uuid
         RETURNING id, code, category, type, name, rate, description, is_active, created_at, updated_at`,
        [
          id,
          dto.code === undefined ? null : dto.code.trim(),
          dto.category ?? null,
          dto.type === undefined ? null : dto.type.trim(),
          dto.name === undefined ? null : dto.name.trim(),
          dto.rate ?? null,
          dto.description !== undefined,
          dto.description?.trim() || null,
          dto.is_active ?? null,
          companyId,
        ],
      );
      if (!result.rowCount) throw new NotFoundException("Jenis pajak Company System tidak ditemukan.");
      return result.rows[0];
    } catch (error: any) {
      if (error?.code === "23505") throw new ConflictException("Kode pajak sudah digunakan di Company System.");
      throw error;
    }
  }

  async remove(id: string) {
    const companyId = await this.getSystemCompanyId();
    try {
      const result = await this.db.query(
        `DELETE FROM system.tax_types WHERE id = $1::uuid AND system_company_id = $2::uuid RETURNING id`,
        [id, companyId],
      );
      if (!result.rowCount) throw new NotFoundException("Jenis pajak Company System tidak ditemukan.");
      return { success: true };
    } catch (error: any) {
      if (error?.code === "23503") throw new BadRequestException("Jenis pajak sudah digunakan dan tidak dapat dihapus.");
      throw error;
    }
  }
}
