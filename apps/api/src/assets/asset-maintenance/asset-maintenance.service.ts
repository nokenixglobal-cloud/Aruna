import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { CompanyAssets } from "../company-assets/entities/company-assets.entity";
import { AssetMaintenance } from "./entities/asset-maintenance.entity";
import { CreateAssetMaintenanceDto } from "./dto/create-asset-maintenance.dto";
import { CompleteAssetMaintenanceDto } from "./dto/complete-asset-maintenance.dto";
import { ApprovalEngineService } from "../../core/approval-engine/approval-engine.service";

@Injectable()
export class AssetMaintenanceService {
  constructor(
    @InjectRepository(AssetMaintenance) private readonly repo: Repository<AssetMaintenance>,
    @InjectRepository(CompanyAssets) private readonly assets: Repository<CompanyAssets>,
    private readonly dataSource: DataSource,
    private readonly approvalEngine: ApprovalEngineService,
  ) {}

  async findAll(companyId: string) {
    return this.repo.createQueryBuilder("maintenance")
      .leftJoinAndSelect("maintenance.asset", "asset")
      .leftJoinAndSelect("asset.kategori", "category")
      .where("maintenance.company_id = :companyId", { companyId })
      .orderBy("maintenance.scheduled_date", "DESC")
      .addOrderBy("maintenance.created_at", "DESC")
      .getMany();
  }

  async findOne(id: string, companyId: string) {
    const row = await this.repo.createQueryBuilder("maintenance")
      .leftJoinAndSelect("maintenance.asset", "asset")
      .leftJoinAndSelect("asset.kategori", "category")
      .where("maintenance.id = :id AND maintenance.company_id = :companyId", { id, companyId })
      .getOne();
    if (!row) throw new NotFoundException("Pekerjaan perawatan tidak ditemukan");
    return row;
  }

  async create(dto: CreateAssetMaintenanceDto, companyId: string, userId: string) {
    if (!companyId || !dto.asset_id || !dto.title?.trim() || !dto.scheduled_date) {
      throw new BadRequestException("Aset, judul pekerjaan, dan tanggal jadwal wajib diisi");
    }
    if (!["preventive", "corrective"].includes(dto.maintenance_type)) {
      throw new BadRequestException("Jenis pekerjaan perawatan tidak valid");
    }
    this.assertDate(dto.scheduled_date, "Tanggal jadwal tidak valid");
    const estimatedCost = Number(dto.estimated_cost ?? 0);
    if (!Number.isFinite(estimatedCost) || estimatedCost < 0) throw new BadRequestException("Estimasi biaya harus nol atau lebih");

    return this.dataSource.transaction(async (manager) => {
      const asset = await manager.getRepository(CompanyAssets).findOne({ where: { id: dto.asset_id, company_id: companyId } });
      if (!asset) throw new NotFoundException("Aset tidak ditemukan pada company ini");

      const maintenanceRepo = manager.getRepository(AssetMaintenance);
      const row = maintenanceRepo.create({
        company_id: companyId,
        asset_id: asset.id,
        maintenance_type: dto.maintenance_type,
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        scheduled_date: dto.scheduled_date,
        assigned_to: dto.assigned_to?.trim() || null,
        estimated_cost: String(estimatedCost),
        status: estimatedCost > 0 ? "draft" : "scheduled",
        created_by: userId || null,
      });
      const saved = await maintenanceRepo.save(row);

      let approvalRequired = false;
      if (estimatedCost > 0) {
        const menuRows = await manager.query(
          `SELECT id
           FROM core.menus
           WHERE is_active = TRUE
             AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/assets/perawatan'
           ORDER BY is_base_menu DESC, order_number ASC
           LIMIT 1`,
        );
        const menuId = menuRows?.[0]?.id;
        if (!menuId) throw new BadRequestException("Menu Perawatan Aset belum tersedia pada konfigurasi menu Company.");

        const context = {
          company_id: companyId,
          menu_id: String(menuId),
          reference_id: String(saved.id),
          requester_id: userId,
        };
        const approval = await this.approvalEngine.startApproval(context, undefined, manager);
        approvalRequired = approval.required;
        if (approval.required) {
          await maintenanceRepo.update(
            { id: saved.id, company_id: companyId, status: "draft" },
            { status: "pending_approval" },
          );
        } else {
          await this.approvalEngine.processWithoutApproval(context, manager);
        }
      }

      return { row: saved, approval_required: approvalRequired };
    });
  }

  async start(id: string, companyId: string) {
    const row = await this.findOne(id, companyId);
    if (!["approved", "scheduled"].includes(row.status)) {
      throw new BadRequestException("Pekerjaan hanya dapat dimulai setelah disetujui atau terjadwal");
    }
    row.status = "in_progress";
    row.started_date = this.today();
    return this.repo.save(row);
  }

  async complete(id: string, companyId: string, userId: string, dto: CompleteAssetMaintenanceDto) {
    const row = await this.findOne(id, companyId);
    if (row.status !== "in_progress") throw new BadRequestException("Pekerjaan harus berstatus Sedang Dikerjakan sebelum diselesaikan");
    this.assertDate(dto.completed_date, "Tanggal selesai tidak valid");
    const actualCost = Number(dto.actual_cost ?? 0);
    if (!Number.isFinite(actualCost) || actualCost < 0) throw new BadRequestException("Biaya aktual harus nol atau lebih");
    row.actual_cost = String(actualCost);
    row.completed_date = dto.completed_date;
    row.completion_note = dto.completion_note?.trim() || null;
    row.capital_review_required = Boolean(dto.capital_review_required);
    row.completed_by = userId || null;
    row.status = "completed";
    return this.repo.save(row);
  }

  private assertDate(value: string, message: string) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new BadRequestException(message);
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new BadRequestException(message);
  }

  private today() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }
}
