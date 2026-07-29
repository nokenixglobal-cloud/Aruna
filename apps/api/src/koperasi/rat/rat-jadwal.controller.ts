//==============================================================
// D:\aruna\apps\api\src\koperasi\rat\rat-jadwal.controller.ts
//==============================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
  BadRequestException,
} from "@nestjs/common";
import { RatJadwalService } from "./rat-jadwal.service";

@Controller("koperasi/rat/jadwal")
export class RatJadwalController {
  constructor(private readonly service: RatJadwalService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.service.findAll(req.user.company_id);
  }

  @Post()
  create(
    @Req() req: any,
    @Body() body: any
  ) {
    if (!body.tahun_buku) {
      throw new BadRequestException("Tahun buku wajib diisi");
    }

    return this.service.create(req.user.company_id, body);
  }

  @Put(":id")
  update(
    @Param("id") id: string,
    @Req() req: any,
    @Body() body: any
  ) {
    return this.service.update(id, req.user.company_id, body);
  }

  @Delete(":id")
  remove(
    @Param("id") id: string,
    @Req() req: any
  ) {
    return this.service.remove(id, req.user.company_id);
  }
}