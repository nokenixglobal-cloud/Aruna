import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { DataSource } from "typeorm";
import { ApprovalEngineService } from "../../core/approval-engine/approval-engine.service";
import { MutasiRepository } from "./repositories/mutasi.repository";
import { CreateMutasiDto } from "./dto/create-mutasi.dto";

@Injectable()
export class MutasiService {
  constructor(
    private readonly repo: MutasiRepository,
    private readonly dataSource: DataSource,
    private readonly approvalEngine: ApprovalEngineService,
  ) {}

  async list(companyId: string) {
    return this.repo.list(companyId);
  }

  async detail(companyId: string, id: string) {
    const data = await this.repo.detail(companyId, id);
    if (!data) throw new NotFoundException("Mutasi tidak ditemukan");
    return data;
  }

  async create(companyId: string, userId: string, dto: CreateMutasiDto) {
    if (!companyId || !userId) throw new BadRequestException("Company dan akun pengaju wajib tersedia.");
    if (!dto?.manpower_id || !dto?.jabatan_id) throw new BadRequestException("Karyawan dan jabatan tujuan wajib dipilih.");

    return this.dataSource.transaction(async (manager) => {
      const manpowerRows = await manager.query(
        `SELECT id, jabatan_id, unit_usaha_id, penempatan_type, status, employment_status
         FROM companies.company_manpower
         WHERE id = $1::uuid AND company_id = $2::uuid
         FOR UPDATE`,
        [dto.manpower_id, companyId],
      );
      const manpower = manpowerRows?.[0];
      if (!manpower) throw new NotFoundException("Data karyawan tidak ditemukan pada Company ini.");
      if (manpower.status !== "approved" || manpower.employment_status !== "active") {
        throw new BadRequestException("Mutasi hanya dapat diajukan untuk karyawan aktif yang sudah disetujui.");
      }

      const pendingRows = await manager.query(
        `SELECT id FROM companies.company_mutasi
         WHERE company_id = $1::uuid AND manpower_id = $2::uuid AND status = 'pending'
         LIMIT 1`,
        [companyId, dto.manpower_id],
      );
      if (pendingRows.length) throw new ConflictException("Karyawan ini masih memiliki pengajuan mutasi yang menunggu persetujuan.");

      const jobRows = await manager.query(
        `SELECT id FROM companies.company_jabatan
         WHERE id = $1::uuid AND company_id = $2::uuid AND is_active = TRUE
         LIMIT 1`,
        [dto.jabatan_id, companyId],
      );
      if (!jobRows.length) throw new BadRequestException("Jabatan tujuan tidak aktif atau bukan milik Company ini.");

      const penempatanType = dto.unit_usaha_id ? "unit" : "company";
      if (dto.unit_usaha_id) {
        const unitRows = await manager.query(
          `SELECT unit_uuid FROM companies.company_units
         WHERE unit_uuid = $1::uuid AND company_id = $2::uuid AND is_active = TRUE
           LIMIT 1`,
          [dto.unit_usaha_id, companyId],
        );
        if (!unitRows.length) throw new BadRequestException("Penempatan tujuan bukan unit usaha milik Company ini.");
      }

      const placementRows = await manager.query(
        `SELECT 1
         FROM companies.company_struktur
         WHERE company_id = $1::uuid
           AND jabatan_id = $2::uuid
           AND unit_id IS NOT DISTINCT FROM $3::uuid
           AND is_active = TRUE
         LIMIT 1`,
        [companyId, dto.jabatan_id, dto.unit_usaha_id ?? null],
      );
      if (!placementRows.length) {
        throw new BadRequestException("Jabatan tujuan belum tersedia pada penempatan Company atau unit yang dipilih.");
      }

      const sameJob = String(manpower.jabatan_id) === String(dto.jabatan_id);
      const samePlacement = String(manpower.penempatan_type ?? "company") === penempatanType
        && String(manpower.unit_usaha_id ?? "") === String(dto.unit_usaha_id ?? "");
      if (sameJob && samePlacement) throw new BadRequestException("Jabatan dan penempatan karyawan sudah sesuai dengan tujuan yang dipilih.");

      const mutasiRows = await manager.query(
        `INSERT INTO companies.company_mutasi
          (company_id, manpower_id, jabatan_id, unit_usaha_id, penempatan_type, alasan, status)
         VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid, $5, NULLIF(BTRIM($6::text), ''), 'pending')
         RETURNING id, company_id, manpower_id, jabatan_id, unit_usaha_id, penempatan_type, alasan, status, created_at`,
        [companyId, dto.manpower_id, dto.jabatan_id, dto.unit_usaha_id ?? null, penempatanType, dto.alasan ?? null],
      );
      const mutation = mutasiRows?.[0];
      if (!mutation) throw new BadRequestException("Pengajuan mutasi gagal dibuat.");

      const menuRows = await manager.query(
        `SELECT id FROM core.menus
         WHERE is_active = TRUE
           AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/hr-payroll/mutasi-karyawan'
         ORDER BY is_base_menu DESC, order_number ASC
         LIMIT 1`,
      );
      const menuId = menuRows?.[0]?.id;
      if (!menuId) throw new BadRequestException("Menu Mutasi Karyawan belum tersedia pada konfigurasi menu Company.");

      const context = {
        company_id: companyId,
        menu_id: String(menuId),
        reference_id: String(mutation.id),
        requester_id: userId,
      };
      const approval = await this.approvalEngine.startApproval(context, undefined, manager);
      if (!approval.required) await this.approvalEngine.processWithoutApproval(context, manager);

      return {
        ...mutation,
        status: approval.required ? "pending" : "approved",
        approval_required: approval.required,
        approval_request_id: approval.request_id ?? null,
        message: approval.required
          ? "Pengajuan mutasi dikirim ke Approval Center."
          : "Mutasi langsung diterapkan sesuai konfigurasi approval.",
      };
    });
  }
}
