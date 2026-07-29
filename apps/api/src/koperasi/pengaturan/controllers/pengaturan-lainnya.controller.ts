//================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\controllers\pengaturan-lainnya.controller.ts
//================================================================================

import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { PengaturanLainnyaService } from '../services/pengaturan-lainnya.service';
import { CreatePengaturanLainnyaDto } from '../dto/create-pengaturan-lainnya.dto';

@Controller('koperasi/pengaturan-lainnya')
export class PengaturanLainnyaController {
  constructor(
    private readonly service: PengaturanLainnyaService,
  ) {}

  @Get()
  async find(@Req() req) {
    const company_id = req.user.company_id;
    return this.service.findByCompany(company_id);
  }

  @Post()
  async save(
    @Req() req,
    @Body() dto: CreatePengaturanLainnyaDto,
  ) {
    const company_id = req.user.company_id;
    return this.service.upsert(company_id, dto);
  }
}
