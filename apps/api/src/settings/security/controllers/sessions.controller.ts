//===========================================================================
// D:\aruna\apps\api\src\settings\security\controllers\sessions.controller.ts
//===========================================================================

import { Controller, Post, Body, Get } from '@nestjs/common';
import { SessionsService } from '../services/sessions.service';
import {
  CreateSessionDto,
  EndSessionDto,
  FilterSessionDto,
} from '../dto/sessions.dto';

@Controller('pengaturan/security/sessions')
export class SessionsController {
  constructor(private readonly service: SessionsService) {}

  @Post('create')
  async create(@Body() dto: CreateSessionDto) {
    return this.service.create(dto);
  }

  @Post('update-activity')
  async updateActivity(@Body() body: { session_id: number }) {
    return this.service.updateActivity(body.session_id);
  }

  @Post('list')
  async list(@Body() dto: FilterSessionDto) {
    return this.service.list(dto);
  }

  @Post('end')
  async endSession(@Body() dto: EndSessionDto) {
    return this.service.endSession(dto);
  }

  @Post('clear-old')
  async clearOld(@Body() body: { days?: number }) {
    return this.service.clearOld(body.days ?? 30);
  }
}
