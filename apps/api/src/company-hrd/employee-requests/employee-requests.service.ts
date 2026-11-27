import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { DataSource } from "typeorm";
import { ApprovalEngineService } from "../../core/approval-engine/approval-engine.service";
import { EmployeeRequestsRepository } from "./employee-requests.repository";
import { EmployeeRequest } from "./entities/employee-request.entity";
import { CreateRequestDto } from "./dto/create-request.dto";

@Injectable()
export class EmployeeRequestsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly repo: EmployeeRequestsRepository,
    private readonly approvalEngine: ApprovalEngineService,
  ) {}

  async create(user: any, dto: CreateRequestDto) {
    if (!user?.id) throw new ForbiddenException("Akun pengaju tidak ditemukan.");

    return this.dataSource.transaction(async (manager) => {
      const manpowerRows = await manager.query(
        `SELECT id, company_id
         FROM companies.company_manpower
         WHERE user_id = $1::uuid AND is_active = true
         ORDER BY created_at DESC
         LIMIT 1`,
        [user.id],
      );
      const manpower = manpowerRows?.[0];
      if (!manpower) throw new BadRequestException("Data karyawan aktif tidak ditemukan.");

      const menuRows = await manager.query(
        `SELECT id
         FROM core.menus
         WHERE is_active = TRUE
           AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/hr-payroll/absensi-cuti'
         ORDER BY is_base_menu DESC, order_number ASC
         LIMIT 1`,
      );
      const menuId = menuRows?.[0]?.id;
      if (!menuId) {
        throw new ConflictException("Menu Absensi & Cuti tidak ditemukan pada konfigurasi menu company.");
      }

      const repository = manager.getRepository(EmployeeRequest);
      const request = repository.create({
        request_type: dto.request_type,
        request_date: dto.request_date,
        reason: dto.reason?.trim() || undefined,
        overtime_start: dto.overtime_start ? new Date(dto.overtime_start) : undefined,
        overtime_end: dto.overtime_end ? new Date(dto.overtime_end) : undefined,
        company_id: String(manpower.company_id),
        manpower_id: String(manpower.id),
        created_by: String(user.id),
        approval_status: "pending",
        input_source: "web",
        overtime_minutes: this.getOvertimeMinutes(dto),
      });
      const saved = await repository.save(request);

      const context = {
        company_id: String(manpower.company_id),
        menu_id: String(menuId),
        reference_id: saved.id,
        requester_id: String(user.id),
      };
      const approval = await this.approvalEngine.startApproval(context, undefined, manager);

      if (approval.required) {
        return {
          ...saved,
          approval_required: true,
          approval_status: "pending",
          approval_request_id: approval.request_id,
          approval_current_step: approval.current_step ?? null,
        };
      }

      await this.approvalEngine.processWithoutApproval(context, manager);
      return {
        ...saved,
        approval_required: false,
        approval_status: "approved",
        approval_request_id: null,
        approval_current_step: null,
      };
    });
  }

  private getOvertimeMinutes(dto: CreateRequestDto): number {
    if (dto.request_type !== "OVERTIME" || !dto.overtime_start || !dto.overtime_end) return 0;
    const minutes = Math.floor((new Date(dto.overtime_end).getTime() - new Date(dto.overtime_start).getTime()) / 60000);
    if (!Number.isFinite(minutes) || minutes <= 0) {
      throw new BadRequestException("Waktu selesai lembur harus setelah waktu mulai.");
    }
    return minutes;
  }

  async findMyRequests(user: any) {
    const rows = await this.dataSource.query(
      `SELECT id
       FROM companies.company_manpower
       WHERE user_id = $1::uuid AND is_active = true
       ORDER BY created_at DESC
       LIMIT 1`,
      [user.id],
    );
    if (!rows?.[0]) return [];
    return this.repo.findByManpower(String(rows[0].id));
  }

  async findCompanyRequests(user: any) {
    const companyId = user?.company_id;
    if (!companyId) throw new ForbiddenException("Akses perusahaan tidak tersedia.");
    return { data: await this.repo.findByCompany(companyId) };
  }

  async findOne(id: string, user: any) {
    const data = await this.repo.findById(id);
    if (!data) throw new BadRequestException("Data pengajuan tidak ditemukan.");

    const isOwner = String(data.created_by ?? "") === String(user?.id ?? "");
    const belongsToCompany = Boolean(user?.company_id) && String(data.company_id) === String(user.company_id);
    if (!isOwner && !belongsToCompany) {
      throw new ForbiddenException("Anda tidak memiliki akses ke detail pengajuan ini.");
    }
    return data;
  }
}
