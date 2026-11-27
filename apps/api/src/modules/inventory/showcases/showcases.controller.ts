//=================================================================
// apps\api\src\modules\inventory\showcases\showcases.controller.ts
//=================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Patch,
  Query,
} from "@nestjs/common";
import { RequireTenantMenuRoute } from "../../../core/authz/tenant-menu.decorator";

import { ShowcasesService } from "./showcases.service";

import { CreateShowcaseDto } from "./dto/create-showcase.dto";
import { UpdateShowcaseDto } from "./dto/update-showcase.dto";

@RequireTenantMenuRoute([
  '/dashboard/:contextUuid/konfigurasi/showcases',
  '/dashboard/:contextUuid/unit-konfigurasi/showcases',
])
@Controller("showcases")
export class ShowcasesController {
  constructor(
    private service: ShowcasesService,
  ) {}

  //========================================================================
  // GET ALL
  //========================================================================

  @Get()
  getAll(
    @Query("tenantId") tenantId?: string,
    @Query("unitUuid") unitUuid?: string,
    @Query("warehouseId") warehouseId?: string,
  ) {
    return this.service.findAll(
      tenantId,
      unitUuid,
      warehouseId,
    );
  }

  //========================================================================
  // GET ONE
  //========================================================================

  @Get(":id")
  getOne(
    @Param("id") id: string,
  ) {
    return this.service.findOne(id);
  }

  //========================================================================
  // CREATE
  //========================================================================

  @Post()
  create(
    @Body() dto: CreateShowcaseDto,
  ) {
    return this.service.create(dto);
  }

  //========================================================================
  // UPDATE
  //========================================================================

  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateShowcaseDto,
  ) {
    return this.service.update(
      id,
      dto,
    );
  }

  //========================================================================
  // TOGGLE ACTIVE
  //========================================================================

  @Patch(":id/toggle-active")
  toggleActive(
    @Param("id") id: string,
  ) {
    return this.service.toggleActive(id);
  }

  //========================================================================
  // DELETE — PERMANENT
  //========================================================================

  @Delete(":id")
  remove(
    @Param("id") id: string,
  ) {
    return this.service.remove(id);
  }
}
