
//========================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\controllers\pengaturan-simpanan.controller.ts
//========================================================================================


import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Req,
} from '@nestjs/common';
import { PengaturanSimpananService } from '../services/pengaturan-simpanan.service';
import { CreatePengaturanSimpananDto } from '../dto/create-pengaturan-simpanan.dto';
import { UpdatePengaturanSimpananDto } from '../dto/update-pengaturan-simpanan.dto';

@Controller('koperasi/pengaturan-simpanan')
export class PengaturanSimpananController {
  constructor(private readonly service: PengaturanSimpananService) {}

  @Get()
  async getAktif(@Req() req: any) {
    return this.service.findAktif(req.user.company_id);
  }

  /**
   * 🔥 SAVE (AUTO INSERT / UPDATE)
   */
  @Post()
  async save(@Req() req: any, @Body() dto: CreatePengaturanSimpananDto) {
    return this.service.saveOrUpdate(req.user.company_id, dto);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePengaturanSimpananDto,
  ) {
    return this.service.update(id, dto);
  }
}
