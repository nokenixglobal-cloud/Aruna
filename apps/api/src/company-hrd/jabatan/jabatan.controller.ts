//================================================================
// D:\aruna\apps\api\src\company-hrd\jabatan\jabatan.controller.ts
//================================================================
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { JabatanService } from './jabatan.service';
import { CreateJabatanDto } from './dto/create-jabatan.dto';
import { UpdateJabatanDto } from './dto/update-jabatan.dto';

@Controller('company-hrd/jabatan')
@UseGuards(AuthGuard('jwt-user'))
export class JabatanController {
  constructor(private readonly service: JabatanService) {}

  /* ================= UTIL ================= */
  private getCompanyId(req: any): string {
    const companyId = req.user?.company_id;
    if (!companyId) {
      throw new BadRequestException('Company ID tidak valid');
    }
    return companyId;
  }

  private getUser(req: any) {
    if (!req.user) {
      throw new BadRequestException('User tidak valid');
    }
    return req.user;
  }

  // ================= LIST =================
  @Get()
  list(@Req() req: any) {
    return this.service.list(this.getCompanyId(req));
  }

  // ================= DETAIL =================
  @Get(':id')
  detail(
    @Req() req: any,
    @Param('id') id: string,
  ) {
    return this.service.detail(
      this.getCompanyId(req),
      id,
    );
  }

  // ================= CREATE =================
  @Post()
  create(
    @Req() req: any,
    @Body() dto: CreateJabatanDto,
  ) {
    const user = this.getUser(req);

    return this.service.create(
      this.getCompanyId(req),
      user.id,
      dto,
    );
  }

  // ================= UPDATE =================
  @Put(':id')
  update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateJabatanDto,
  ) {
    const user = this.getUser(req);

    return this.service.update(
      this.getCompanyId(req),
      id,
      user.id,
      dto,
    );
  }

  // ================= DELETE TANPA PASSWORD =================
  @Delete(':id')
  remove(
    @Req() req: any,
    @Param('id') id: string,
  ) {
    return this.service.remove(
      this.getCompanyId(req),
      id,
    );
  }

  // ================= DELETE DENGAN PASSWORD =================
  @Post(':id/delete')
  removeWithPassword(
    @Req() req: any,
    @Param('id') id: string,
    @Body('password') password: string,
  ) {
    const user = this.getUser(req);

    return this.service.removeWithPassword(
      this.getCompanyId(req),
      id,
      password,
      user,
    );
  }
}