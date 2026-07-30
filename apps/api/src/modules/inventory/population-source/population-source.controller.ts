//=================================================================================
// apps\api\src\modules\inventory\population-source\population-source.controller.ts
//=================================================================================

import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
} from "@nestjs/common";

import { PopulationSourceService } from "./population-source.service";
import { CreatePopulationSourceDto } from "./dto/create-population-source.dto";
import { UpdatePopulationSourceDto } from "./dto/update-population-source.dto";

@Controller("units/:unitId/population-source-types")
export class PopulationSourceController {
  constructor(
    private readonly service: PopulationSourceService,
  ) {}

  @Get()
  async findAll(
    @Param("unitId") unitId: string,
  ) {
    const data = await this.service.findAll(unitId);

    return {
      success: true,
      data,
    };
  }

  @Post()
  async create(
    @Param("unitId") unitId: string,
    @Body() dto: CreatePopulationSourceDto,
  ) {
    const data = await this.service.create(unitId, dto);

    return {
      success: true,
      message: "Berhasil ditambahkan",
      data,
    };
  }

  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() dto: UpdatePopulationSourceDto,
  ) {
    const data = await this.service.update(id, dto);

    return {
      success: true,
      data,
    };
  }

  @Patch(":id/toggle")
  async toggle(
    @Param("id") id: string,
    @Body("is_active") is_active: boolean,
  ) {
    await this.service.toggle(id, is_active);

    return {
      success: true,
    };
  }

  @Delete(":id")
  async remove(
    @Param("id") id: string,
  ) {
    await this.service.remove(id);

    return {
      success: true,
    };
  }
}