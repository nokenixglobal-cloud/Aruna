//===========================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\dto\update-pengaturan-shu.dto.ts
//===========================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Req,
} from '@nestjs/common';
import { PengaturanShuService } from '../services/pengaturan-shu.service';
import { CreatePengaturanShuDto } from '../dto/create-pengaturan-shu.dto';

@Controller('koperasi/pengaturan-shu')
export class PengaturanShuController {
  constructor(private readonly service: PengaturanShuService) {}

  @Get()
  async getAktif(@Req() req: any) {
    return this.service.findAktif(req.user.company_id);
  }

  @Post()
  async save(@Req() req: any, @Body() dto: CreatePengaturanShuDto) {
    return this.service.saveOrUpdate(req.user.company_id, dto);
  }
}
