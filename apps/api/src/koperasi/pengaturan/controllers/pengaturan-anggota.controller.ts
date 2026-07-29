//=======================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\controllers\pengaturan-anggota.controller.ts
//=======================================================================================

import {
  Body,
  Controller,
  Get,
  Post,
  Req,
} from '@nestjs/common';
import { PengaturanAnggotaService } from '../services/pengaturan-anggota.service';
import { CreatePengaturanAnggotaDto } from '../dto/create-pengaturan-anggota.dto';

@Controller('koperasi/pengaturan-anggota')
export class PengaturanAnggotaController {
  constructor(private readonly service: PengaturanAnggotaService) {}

  @Get()
  async find(@Req() req) {
    const company_id = req.user.company_id;
    return this.service.findByCompany(company_id);
  }

  @Post()
  async save(
    @Req() req,
    @Body() dto: CreatePengaturanAnggotaDto,
  ) {
    const company_id = req.user.company_id;
    return this.service.upsert(company_id, dto);
  }
}
