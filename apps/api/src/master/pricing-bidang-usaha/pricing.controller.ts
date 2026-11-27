// ===================================================================
// apps/api/src/master/pricing-bidang-usaha/pricing.controller.ts
// ===================================================================

import {

  Controller,

  Get,

  Post,

  Patch,

  Delete,

  Param,

  Body,

  HttpCode,

  HttpStatus,

} from "@nestjs/common";

import { PricingService } from "./pricing.service";

import { CreatePricingDto } from "./dto/create-pricing.dto";

import { UpdatePricingDto } from "./dto/update-pricing.dto";

/* =====================================================
   CONTROLLER
===================================================== */

@Controller("master/pricing-bidang-usaha")

export class PricingController {

  constructor(

    private readonly service: PricingService,

  ) {}

  /* =====================================================
     GET ALL
  ===================================================== */

  @Get()

  @HttpCode(HttpStatus.OK)

  findAll() {

    return this.service.findAll();

  }

  /* =====================================================
     GET BY ID
  ===================================================== */

  @Get(":id")

  @HttpCode(HttpStatus.OK)

  findOne(

    @Param("id")
    id: string,

  ) {

    return this.service.findOneById(id);

  }

  /* =====================================================
     CREATE
  ===================================================== */

  @Post()

  @HttpCode(HttpStatus.CREATED)

  create(

    @Body()
    dto: CreatePricingDto,

  ) {

    return this.service.createOrUpdate(dto);

  }

  /* =====================================================
     UPDATE
  ===================================================== */

  @Patch(":id")

  @HttpCode(HttpStatus.OK)

  update(

    @Param("id")
    id: string,

    @Body()
    dto: UpdatePricingDto,

  ) {

    return this.service.updateById(id, dto);

  }

  /* =====================================================
     DELETE
  ===================================================== */

  @Delete(":id")

  @HttpCode(HttpStatus.NO_CONTENT)

  remove(

    @Param("id")
    id: string,

  ) {

    return this.service.remove(id);

  }

}