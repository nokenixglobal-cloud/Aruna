//=======================================================
// D:\aruna\apps\api\src\company-hrd\team\team.controller.ts
//=======================================================

import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Param,
  Body,
  Req,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { TeamService } from './team.service';

@Controller('company-hrd/team')
export class TeamController {
  constructor(private readonly service: TeamService) {}

  /* ================= HELPER ================= */

  private extractCompanyId(req: any): string {
    const companyId =
      req.user?.company?.id ?? req.user?.company_id;

    if (!companyId) {
      throw new ForbiddenException('Company tidak ditemukan');
    }

    return companyId;
  }

  /* ================= LIST ================= */

  @Get()
  async list(@Req() req: any) {
    const companyId = this.extractCompanyId(req);
    return this.service.list(companyId);
  }

  /* ================= CREATE ================= */

  @Post()
  async create(@Req() req: any, @Body() body: any) {
    const companyId = this.extractCompanyId(req);

    if (!body) {
      throw new BadRequestException('Payload tidak valid');
    }

    return this.service.create(companyId, body);
  }

  /* ================= REMOVE ================= */

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    const companyId = this.extractCompanyId(req);

    if (!id) {
      throw new BadRequestException('ID tidak valid');
    }

    return this.service.remove(companyId, id);
  }
/* ================= TOGGLE ACTIVE ================= */

  @Patch(':id/toggle')
  async toggle(@Req() req: any, @Param('id') id: string) {
    const companyId = this.extractCompanyId(req);

    if (!id) {
      throw new BadRequestException('User ID tidak valid');
    }

    return this.service.toggle(companyId, id);
  }  
}