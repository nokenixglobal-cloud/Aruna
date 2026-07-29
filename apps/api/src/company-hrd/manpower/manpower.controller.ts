//==================================================================
// D:\aruna\apps\api\src\company-hrd\manpower\manpower.controller.ts
//==================================================================

import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { ManpowerService } from './manpower.service';
import { CreateManpowerDto } from './dto/create.manpower.dto';
import { UpdateManpowerDto } from './dto/update.manpower.dto';

@UseGuards(AuthGuard('jwt-user'))
@Controller('company-hrd/manpower')
export class ManpowerController {
  constructor(private readonly service: ManpowerService) {}

  /* ================= UTIL ================= */
  private getCompanyId(req: any): string {
    const companyId = req.user?.company_id;
    if (!companyId) {
      throw new BadRequestException('Company ID tidak valid');
    }
    return companyId;
  }

  private getUserId(req: any): string {
    const userId = req.user?.id;
    if (!userId) {
      throw new BadRequestException('User ID tidak valid');
    }
    return userId;
  }

  /* ================= LIST ================= */
  @Get()
  list(
    @Req() req: any,
    @Query('unit_uuid') unitId?: string
  ) {
    return this.service.list(this.getCompanyId(req), unitId);
  }

  /* ================= DETAIL ================= */
  @Get(':id')
  detail(@Req() req: any, @Param('id') id: string) {
    return this.service.detail(
      this.getCompanyId(req),
      id,
    );
  }

  /* ================= CREATE ================= */
  @Post()
  create(@Req() req: any, @Body() dto: CreateManpowerDto) {
    return this.service.create(
      this.getCompanyId(req),
      this.getUserId(req),
      dto,
    );
  }

  /* ================= UPDATE (EDIT) ================= */
  @Put(':id')
  update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateManpowerDto,
  ) {
    return this.service.update(
      this.getCompanyId(req),
      id,
      dto,
    );
  }

  /* ================= APPROVE ================= */
  @Put(':id/approve')
  approve(@Req() req: any, @Param('id') id: string) {
    return this.service.approve(
      this.getCompanyId(req),
      id,
    );
  }

  /* ================= REJECT ================= */
  @Put(':id/reject')
  reject(@Req() req: any, @Param('id') id: string) {
    return this.service.reject(
      this.getCompanyId(req),
      id,
    );
  }

  /* ================= DELETE (HAPUS) ================= */
  @Post(':id/delete')
  removeWithPassword(
    @Req() req: any,
    @Param('id') id: string,
    @Body('password') password: string,
  ) {
    return this.service.removeWithPassword(
      this.getCompanyId(req),
      req.user,
      id,
      password,
    );
  }
}
