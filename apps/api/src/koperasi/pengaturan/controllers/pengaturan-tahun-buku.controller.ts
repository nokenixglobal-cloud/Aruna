//===========================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\controllers\pengaturan-tahun-buku.controller.ts
//===========================================================================

import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { PengaturanTahunBukuService } from '../services/pengaturan-tahun-buku.service';
import { CreatePengaturanTahunBukuDto } from '../dto/create-pengaturan-tahun-buku.dto';

@Controller('koperasi/pengaturan-tahun-buku')
export class PengaturanTahunBukuController {
  constructor(
    private readonly service: PengaturanTahunBukuService,
  ) {}

  @Get()
  async find(@Req() req) {
    const company_id = req.user.company_id;
    return this.service.findByCompany(company_id);
  }

  @Post()
  async save(
    @Req() req,
    @Body() dto: CreatePengaturanTahunBukuDto,
  ) {
    const company_id = req.user.company_id;
    return this.service.upsert(company_id, dto);
  }
}
