// =====================================================
// apps\api\src\koperasi\rat\rat-keputusan.controller.ts
// =====================================================
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserGuard } from '../../system/users/user.guard';
import { RatKeputusanService } from './rat-keputusan.service';

@Controller('koperasi/rat/keputusan')
@UseGuards(AuthGuard('jwt-user'), UserGuard)
export class RatKeputusanController {
  constructor(private readonly service: RatKeputusanService) {}

  // =====================================================
  // LIST AGENDA (READ)
  // =====================================================
  @Get(':ratJadwalId')
  async list(
    @Req() req: any,
    @Param('ratJadwalId') ratJadwalId: string,
  ) {
    return this.service.list(req.user, ratJadwalId);
  }

  // =====================================================
  // CREATE AGENDA (OTORISASI DI SERVICE)
  // =====================================================
  @Post()
  async create(@Req() req: any, @Body() body: any) {
    return this.service.create(req.user, body);
  }

  // =====================================================
  // UPDATE AGENDA (OTORISASI DI SERVICE)
  // =====================================================
  @Put(':id')
  async update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.service.update(req.user, id, body);
  }

  // =====================================================
  // DELETE AGENDA (OTORISASI DI SERVICE)
  // =====================================================
  @Delete(':id')
  async remove(
    @Req() req: any,
    @Param('id') id: string,
    @Body('rat_jadwal_id') ratJadwalId: string,
  ) {
    return this.service.remove(req.user, id, ratJadwalId);
  }
}