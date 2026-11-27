//====================================================================================
// apps\api\src\modules\inventory\stock-import-logs\stock-import-logs.controller.ts
//====================================================================================
 
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from "@nestjs/common";
import { RequireTenantMenuRoute } from "../../../core/authz/tenant-menu.decorator";

import { StockImportLogsService } from "./stock-import-logs.service";

import { CreateStockImportLogDto } from "./dto/create-stock-import-log.dto";
import { UpdateStockImportLogDto } from "./dto/update-stock-import-log.dto";

@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/inventory')
@Controller("stock-import-logs")
export class StockImportLogsController {
  constructor(
    private readonly service: StockImportLogsService,
  ) {}

  @Get()
  findAll(
    @Query("tenant_id")
    tenantId?: string,

    @Query("unit_uuid")
    unitUuid?: string,

    @Query("warehouse_id")
    warehouseId?: string,
  ) {
    return this.service.findAll(
      tenantId,
      unitUuid,
      warehouseId,
    );
  }

  @Get(":id")
  findOne(
    @Param("id")
    id: string,
  ) {
    return this.service.findOne(id);
  }

  @Post()
  create(
    @Body()
    dto: CreateStockImportLogDto,
  ) {
    return this.service.create(dto);
  }

  @Put(":id")
  update(
    @Param("id")
    id: string,

    @Body()
    dto: UpdateStockImportLogDto,
  ) {
    return this.service.update(
      id,
      dto,
    );
  }

  @Delete(":id")
  remove(
    @Param("id")
    id: string,
  ) {
    return this.service.remove(id);
  }
}

