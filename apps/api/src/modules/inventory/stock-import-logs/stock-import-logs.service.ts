//==============================================================================
// apps\api\src\modules\inventory\stock-import-logs\stock-import-logs.service.ts 
//==============================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import {
  Repository,
} from "typeorm";

import { StockImportLog } from "./entities/stock-import-log.entity";

import { CreateStockImportLogDto } from "./dto/create-stock-import-log.dto";

import { UpdateStockImportLogDto } from "./dto/update-stock-import-log.dto";

@Injectable()
export class StockImportLogsService {
  constructor(
    @InjectRepository(StockImportLog)
    private readonly repo: Repository<StockImportLog>,
  ) {}

  private validateScope(
    tenantId?: string | null,
    unitUuid?: string | null,
  ) {
    const hasTenant = !!tenantId;
    const hasUnit = !!unitUuid;

    if (hasTenant === hasUnit) {
      throw new BadRequestException(
        "Stock import log harus memiliki TENANT atau UNIT",
      );
    }
  }

  private validateCounts(
    totalRows: number,
    successRows: number,
    failedRows: number,
  ) {
    if (
      successRows + failedRows >
      totalRows
    ) {
      throw new BadRequestException(
        "success_rows + failed_rows tidak boleh melebihi total_rows",
      );
    }
  }

  async findAll(
    tenantId?: string,
    unitUuid?: string,
    warehouseId?: string,
  ) {
    this.validateScope(
      tenantId,
      unitUuid,
    );

    const qb =
      this.repo
        .createQueryBuilder("log")
        .where(
          tenantId
            ? "log.tenant_id = :tenantId"
            : "log.unit_uuid = :unitUuid",
          tenantId
            ? { tenantId }
            : { unitUuid },
        );

    if (tenantId) {
      qb.andWhere(
        "log.unit_uuid IS NULL",
      );
    } else {
      qb.andWhere(
        "log.tenant_id IS NULL",
      );
    }

    if (warehouseId) {
      qb.andWhere(
        "log.warehouse_id = :warehouseId",
        {
          warehouseId,
        },
      );
    }

    return qb
      .orderBy(
        "log.created_at",
        "DESC",
      )
      .getMany();
  }

  async findOne(id: string) {
    const log =
      await this.repo.findOne({
        where: { id },
      });

    if (!log) {
      throw new NotFoundException(
        "Stock import log not found",
      );
    }

    return log;
  }

  async create(
    dto: CreateStockImportLogDto,
  ) {
    this.validateScope(
      dto.tenant_id,
      dto.unit_uuid,
    );

    const totalRows =
      dto.total_rows ?? 0;

    const successRows =
      dto.success_rows ?? 0;

    const failedRows =
      dto.failed_rows ?? 0;

    this.validateCounts(
      totalRows,
      successRows,
      failedRows,
    );

    const log =
      this.repo.create({
        tenant_id:
          dto.tenant_id ?? null,

        unit_uuid:
          dto.unit_uuid ?? null,

        warehouse_id:
          dto.warehouse_id,

        file_name:
          dto.file_name ?? null,

        total_rows:
          totalRows,

        success_rows:
          successRows,

        failed_rows:
          failedRows,

        imported_by:
          dto.imported_by ?? null,
      });

    return this.repo.save(log);
  }

  async update(
    id: string,
    dto: UpdateStockImportLogDto,
  ) {
    const log =
      await this.repo.findOne({
        where: { id },
      });

    if (!log) {
      throw new NotFoundException(
        "Stock import log not found",
      );
    }

    const tenantId =
      dto.tenant_id !== undefined
        ? dto.tenant_id
        : log.tenant_id;

    const unitUuid =
      dto.unit_uuid !== undefined
        ? dto.unit_uuid
        : log.unit_uuid;

    this.validateScope(
      tenantId,
      unitUuid,
    );

    const totalRows =
      dto.total_rows ??
      log.total_rows;

    const successRows =
      dto.success_rows ??
      log.success_rows;

    const failedRows =
      dto.failed_rows ??
      log.failed_rows;

    this.validateCounts(
      totalRows,
      successRows,
      failedRows,
    );

    Object.assign(log, {
      tenant_id:
        tenantId ?? null,

      unit_uuid:
        unitUuid ?? null,

      warehouse_id:
        dto.warehouse_id ??
        log.warehouse_id,

      file_name:
        dto.file_name !== undefined
          ? dto.file_name
          : log.file_name,

      total_rows:
        totalRows,

      success_rows:
        successRows,

      failed_rows:
        failedRows,

      imported_by:
        dto.imported_by !== undefined
          ? dto.imported_by
          : log.imported_by,
    });

    return this.repo.save(log);
  }

  async remove(id: string) {
    const log =
      await this.repo.findOne({
        where: { id },
      });

    if (!log) {
      throw new NotFoundException(
        "Stock import log not found",
      );
    }

    await this.repo.delete(id);

    return {
      success: true,
    };
  }
}
