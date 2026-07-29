//================================================================
// D:\aruna\apps\api\src\company-hrd\absensi\lembur\lembur.controller.ts
//================================================================

import {
  Controller,
  Patch,
  Param,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserGuard } from '../../../system/users/user.guard';
import { LemburService } from './lembur.service';

@Controller('company-hrd/lembur')
@UseGuards(AuthGuard('jwt-user'), UserGuard)
export class LemburController {
  constructor(private readonly service: LemburService) {}

  @Patch(':id/approve')
  async approve(
    @Req() req: any,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.service.approve(req.user, id);
  }

  @Patch(':id/reject')
  async reject(
    @Req() req: any,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.service.reject(req.user, id);
  }
}