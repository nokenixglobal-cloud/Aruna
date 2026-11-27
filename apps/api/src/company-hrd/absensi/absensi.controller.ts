//=======================================================
// apps\api\src\company-hrd\absensi\absensi.controller.ts
//=======================================================

import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Req,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserGuard } from '../../core/users/user.guard';
import { AbsensiService } from './absensi.service';

@Controller('company-hrd/absensi')
@UseGuards(AuthGuard('jwt-user'), UserGuard)
export class AbsensiController {
  constructor(private readonly service: AbsensiService) {}

  @Post('check-in')
  async checkIn(@Req() req: any, @Body() body: any) {
    return this.service.checkIn(req.user, body, req);
  }

  @Post('check-out')
  async checkOut(@Req() req: any, @Body() body: any) {
    return this.service.checkOut(req.user, body);
  }

  @Get()
  async findAll(
    @Req() req: any,
    @Query('date') date?: string,
  ) {
    return this.service.findAllByDate(req.user, date);
  }

  /** Employee self-service: never return another employee's attendance rows. */
  @Get('mine')
  async findMine(
    @Req() req: any,
    @Query('date') date?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.findMine(req.user, { date, from, to });
  }

  @Get(':id')
  async findOne(
    @Req() req: any,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.service.findOne(req.user, id);
  }

  @Patch(':id')
  async update(
    @Req() req: any,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: any,
  ) {
    return this.service.updateManual(req.user, id, body);
  }

  @Delete(':id')
  async remove(
    @Req() req: any,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.service.softDelete(req.user, id);
  }
}
