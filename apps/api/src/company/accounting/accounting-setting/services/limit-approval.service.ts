import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { LimitApproval } from "../entities/limit-approval.entity";

@Injectable()
export class LimitApprovalService {
  constructor(
    @InjectRepository(LimitApproval)
    private readonly repo: Repository<LimitApproval>,
  ) {}

  private ensureCompany(companyId: string) {
    if (!companyId) throw new BadRequestException("Company tidak terdeteksi.");
  }

  async findAll(companyId: string) {
    this.ensureCompany(companyId);
    return this.repo.manager.query(
      `SELECT la.id, la.company_id, la.role_id,
              cr.name AS role_name, cr.description AS role_description,
              cr.is_active AS role_is_active, la.nominal, la.keterangan,
              la.is_active, la.created_at, la.updated_at
       FROM finance.limit_approvals la
       INNER JOIN core.company_roles cr
         ON cr.id = la.role_id AND cr.company_id = la.company_id
       WHERE la.company_id = $1::uuid
       ORDER BY cr.name ASC, la.created_at ASC`,
      [companyId],
    );
  }

  private async getActiveCompanyRole(companyId: string, roleId: string) {
    const rows = await this.repo.manager.query(
      `SELECT id, name, description, is_active
       FROM core.company_roles
       WHERE id = $1::uuid AND company_id = $2::uuid
       LIMIT 1`,
      [roleId, companyId],
    );
    const role = rows[0];
    if (!role) throw new NotFoundException("Jabatan perusahaan tidak ditemukan.");
    if (!role.is_active) throw new BadRequestException("Jabatan perusahaan yang dipilih tidak aktif.");
    return role;
  }

  async create(payload: {
    role_id: string;
    nominal: number;
    keterangan?: string;
    companyId: string;
  }) {
    this.ensureCompany(payload.companyId);
    if (!payload.role_id) throw new BadRequestException("Jabatan wajib dipilih.");
    const nominal = Number(payload.nominal);
    if (!Number.isFinite(nominal) || nominal <= 0) {
      throw new BadRequestException("Nominal batas persetujuan tidak valid.");
    }

    await this.getActiveCompanyRole(payload.companyId, payload.role_id);
    const existing = await this.repo.findOne({
      where: { company_id: payload.companyId, role_id: payload.role_id },
    });
    if (existing) throw new BadRequestException("Jabatan ini sudah memiliki batas persetujuan Pengeluaran.");

    const saved = await this.repo.save(this.repo.create({
      company_id: payload.companyId,
      role_id: payload.role_id,
      nominal,
      keterangan: payload.keterangan?.trim() || undefined,
      is_active: true,
    }));
    return (await this.findById(payload.companyId, saved.id));
  }

  async update(id: string, payload: {
    role_id?: string;
    nominal?: number;
    keterangan?: string;
    is_active?: boolean;
    companyId: string;
  }) {
    this.ensureCompany(payload.companyId);
    const data = await this.repo.findOne({
      where: { id, company_id: payload.companyId },
    });
    if (!data) throw new NotFoundException("Limit approval tidak ditemukan.");

    if (payload.role_id !== undefined && payload.role_id !== data.role_id) {
      await this.getActiveCompanyRole(payload.companyId, payload.role_id);
      const existing = await this.repo.findOne({
        where: { company_id: payload.companyId, role_id: payload.role_id },
      });
      if (existing && existing.id !== id) {
        throw new BadRequestException("Jabatan ini sudah memiliki batas persetujuan Pengeluaran.");
      }
      data.role_id = payload.role_id;
    }

    if (payload.nominal !== undefined) {
      const nominal = Number(payload.nominal);
      if (!Number.isFinite(nominal) || nominal <= 0) {
        throw new BadRequestException("Nominal batas persetujuan tidak valid.");
      }
      data.nominal = nominal;
    }
    if (payload.keterangan !== undefined) data.keterangan = payload.keterangan.trim() || undefined;
    if (payload.is_active !== undefined) data.is_active = payload.is_active;

    await this.repo.save(data);
    return this.findById(payload.companyId, id);
  }

  private async findById(companyId: string, id: string) {
    const rows = await this.repo.manager.query(
      `SELECT la.id, la.company_id, la.role_id,
              cr.name AS role_name, cr.description AS role_description,
              cr.is_active AS role_is_active, la.nominal, la.keterangan,
              la.is_active, la.created_at, la.updated_at
       FROM finance.limit_approvals la
       INNER JOIN core.company_roles cr
         ON cr.id = la.role_id AND cr.company_id = la.company_id
       WHERE la.company_id = $1::uuid AND la.id = $2::uuid
       LIMIT 1`,
      [companyId, id],
    );
    return rows[0] ?? null;
  }

  async getActiveLimit(companyId: string) {
    this.ensureCompany(companyId);
    return this.repo.manager.query(
      `SELECT la.id, la.company_id, la.role_id,
              cr.name AS role_name, cr.description AS role_description,
              cr.is_active AS role_is_active, la.nominal, la.keterangan,
              la.is_active, la.created_at, la.updated_at
       FROM finance.limit_approvals la
       INNER JOIN core.company_roles cr
         ON cr.id = la.role_id AND cr.company_id = la.company_id
       WHERE la.company_id = $1::uuid
         AND la.is_active = TRUE AND cr.is_active = TRUE
       ORDER BY la.nominal ASC, cr.name ASC`,
      [companyId],
    );
  }

  async remove(id: string, companyId: string) {
    this.ensureCompany(companyId);
    const data = await this.repo.findOne({ where: { id, company_id: companyId } });
    if (!data) throw new NotFoundException("Limit approval tidak ditemukan.");
    return this.repo.delete({ id, company_id: companyId });
  }
}
