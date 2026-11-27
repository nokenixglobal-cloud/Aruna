//================================================================================
// apps/api/src/master/master-brands/brands.controller.ts
//================================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
} from "@nestjs/common";

import {
  BrandsService,
} from "./brands.service";

import {
  CreateBrandDto,
} from "./dto/create-brand.dto";

import {
  UpdateBrandDto,
} from "./dto/update-brand.dto";

@Controller("master/brands")
export class BrandsController {
  constructor(
    private readonly service: BrandsService,
  ) {}

  // =====================================================
  // FIND ALL
  // =====================================================

  @Get()
  findAll() {
    return this.service.findAll();
  }

  // =====================================================
  // FIND ONE
  // =====================================================

  @Get(":id")
  findOne(
    @Param(
      "id",
      ParseUUIDPipe,
    )
    id: string,
  ) {
    return this.service.findOne(
      id,
    );
  }

  // =====================================================
  // CREATE
  // =====================================================

  @Post()
  create(
    @Body()
    dto: CreateBrandDto,
  ) {
    return this.service.create(
      dto,
    );
  }

  // =====================================================
  // UPDATE
  // =====================================================

  @Put(":id")
  update(
    @Param(
      "id",
      ParseUUIDPipe,
    )
    id: string,

    @Body()
    dto: UpdateBrandDto,
  ) {
    return this.service.update(
      id,
      dto,
    );
  }

  // =====================================================
  // TOGGLE
  // =====================================================

  @Patch(":id/toggle")
  toggle(
    @Param(
      "id",
      ParseUUIDPipe,
    )
    id: string,
  ) {
    return this.service.toggle(
      id,
    );
  }

  // =====================================================
  // DELETE
  // =====================================================

  @Delete(":id")
  remove(
    @Param(
      "id",
      ParseUUIDPipe,
    )
    id: string,
  ) {
    return this.service.remove(
      id,
    );
  }
}