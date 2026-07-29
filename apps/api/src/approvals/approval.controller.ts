//=================================================
// src/approvals/controllers/approval.controller.ts
//=================================================
import {
  Controller,
  Post,
  Body,
  Param,
  Req,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';

import { ApprovalService } from './approval.service';
import { ApproveDto } from './dto/approve.dto';
import { ApproverGuard } from '../guards/approver.guard';
import { AuthGuard } from '@nestjs/passport';
import { AnggotaMutasiService } from '../koperasi/anggota-mutasi/anggota-mutasi.service';


@UseGuards(AuthGuard('jwt-user'))
@Controller('approvals')
export class ApprovalController {
  constructor(
    private readonly service: ApprovalService,
    private readonly anggotaMutasiService: AnggotaMutasiService,
  ) {}

  // =================================================
  // REQUEST APPROVAL (USER)
  // =================================================
  @Post()
  request(
    @Req() req,
    @Body() dto: ApproveDto,
  ) {
    return this.service.request(
      req.user.company_id,
      req.user.id,
      dto,
    );
  }

  // =================================================
  // APPROVER ACTIONS
  // =================================================
  @UseGuards(ApproverGuard)
  @Post(':id/approve')
  async approve(
    @Param('id') id: string,
    @Req() req,
    @Body('note') note?: string,
  ) {

    const result = 
    await this.service.approve(
      id,
      req.user.id,
      note,
    );

    if (result.entity_type === 'anggota_mutasi') {
      await this.anggotaMutasiService.approve(result.entity_id);
    }

    return result;
  }

  @UseGuards(ApproverGuard)
  @Post(':id/reject')
  reject(
    @Param('id') id: string,
    @Req() req,
    @Body('note') note?: string,
  ) {
    return this.service.reject(
      id,
      req.user.id,
      note,
    );
  }

  // =================================================
  // LIST & DETAIL
  // =================================================
  @UseGuards(ApproverGuard)
  @Get('pending')
  listPending(@Req() req) {
    return this.service.listPending(
      req.user.company_id,
    );
  }

  @UseGuards(ApproverGuard)
  @Get()
  list(
    @Req() req,
    @Query('status') status?: string,
    @Query('entity_type') entityType?: string,
  ) {
    return this.service.list(
      req.user.company_id,
      status,
      entityType,
    );
  }

  @UseGuards(ApproverGuard)
  @Get(':id')
  detail(
    @Param('id') id: string,
    @Req() req,
  ) {
    return this.service.detail(
      id,
      req.user.company_id,
    );
  }
}
