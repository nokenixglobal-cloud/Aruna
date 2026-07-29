//==================================================================
// D:\aruna\apps\api\src\koperasi\penarikan\penarikan.controller.ts
//==================================================================

import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PenarikanService } from './penarikan.service';
import { EksekusiPenarikanDto } from './dto/eksekusi-penarikan.dto';

@UseGuards(AuthGuard('jwt-user'))
@Controller('koperasi/penarikan')
export class PenarikanController {
  constructor(private readonly service: PenarikanService) {}

  // ===============================
  // GET HAK PENARIKAN
  // ===============================
  @Get('hak/:anggotaId')
  getHak(@Param('anggotaId') anggotaId: string) {
    return this.service.getHakPenarikan(anggotaId);
  }

  // ===============================
  // EKSEKUSI PENARIKAN (FINAL)
  // ===============================
  @Post('eksekusi')
  eksekusi(@Body() dto: EksekusiPenarikanDto) {
    return this.service.eksekusiPenarikan(dto);
  }
}
