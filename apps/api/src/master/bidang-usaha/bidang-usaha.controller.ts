//============================================================
// apps/api/src/master/bidang-usaha/bidang-usaha.controller.ts 
//============================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from "@nestjs/common";

import { AdminGuard } from "../../system/guards/admin.guard";
import { BidangUsahaService } from "./bidang-usaha.service";
import { CreateBidangUsahaDto } from "./dto/create-bidang-usaha.dto";
import { UpdateBidangUsahaDto } from "./dto/update-bidang-usaha.dto";

@Controller("/master/business-fields")
@UseGuards(AdminGuard)
export class BidangUsahaController {
  constructor(
    private readonly service: BidangUsahaService,
  ) {}

  /* =====================================================
     LIST
  ===================================================== */

  @Get()
  async findAll() {
    return this.service.findAll();
  }

  /* =====================================================
     CREATE
  ===================================================== */

  @Post()
  async create(
    @Body()
    dto: CreateBidangUsahaDto,
  ) {
    return this.service.create(dto);
  }

  /* =====================================================
     UPDATE
  ===================================================== */

  @Put(":id")
  async update(
    @Param("id")
    id: string,
    @Body()
    dto: UpdateBidangUsahaDto,
  ) {
    return this.service.update(
      id,
      dto,
    );
  }

  /* =====================================================
     TOGGLE
  ===================================================== */

  @Patch(":id")
  async toggle(
    @Param("id")
    id: string,
    @Body()
    body: {
      is_active: boolean;
    },
  ) {
    return this.service.toggle(
      id,
      body.is_active,
    );
  }

  /* =====================================================
     DELETE
  ===================================================== */

  @Delete(":id")
  async delete(
    @Param("id")
    id: string,
  ) {
    return this.service.delete(id);
  }
}