//=======================================================================================
// apps\api\src\company-hrd\jabatan-tanggungjawab\jabatan-tanggungjawab.controller.ts
//=======================================================================================

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

import { JabatanTanggungjawabService } from "./jabatan-tanggungjawab.service";
import { CreateJabatanTanggungjawabDto } from "./dto/create-jabatan-tanggungjawab.dto";
import { UpdateJabatanTanggungjawabDto } from "./dto/update-jabatan-tanggungjawab.dto";

@Controller("company-hrd/jabatan/:jabatanId/tanggungjawab")
@UseGuards(AuthGuard("jwt-user"))
export class JabatanTanggungjawabController {
  constructor(
    private readonly service: JabatanTanggungjawabService,
  ) {}

  // ================= UTIL =================

  private getCompanyId(req: any): string {
    const companyId = req.user?.company_id;

    if (!companyId) {
      throw new BadRequestException(
        "Company ID tidak valid",
      );
    }

    return companyId;
  }

  private getUser(req: any) {
    if (!req.user) {
      throw new BadRequestException(
        "User tidak valid",
      );
    }

    return req.user;
  }

  // ================= LIST =================

  @Get()
  list(
    @Req() req: any,
    @Param("jabatanId") jabatanId: string,
  ) {
    return this.service.list(
      this.getCompanyId(req),
      jabatanId,
    );
  }

  // ================= DETAIL =================

  @Get(":id")
  detail(
    @Req() req: any,
    @Param("jabatanId") jabatanId: string,
    @Param("id") id: string,
  ) {
    return this.service.detail(
      this.getCompanyId(req),
      jabatanId,
      id,
    );
  }

  // ================= CREATE =================

  @Post()
  create(
    @Req() req: any,
    @Param("jabatanId") jabatanId: string,
    @Body() dto: CreateJabatanTanggungjawabDto,
  ) {
    const user = this.getUser(req);

    return this.service.create(
      this.getCompanyId(req),
      jabatanId,
      user.id,
      dto,
    );
  }

  // ================= UPDATE =================

  @Put(":id")
  update(
    @Req() req: any,
    @Param("jabatanId") jabatanId: string,
    @Param("id") id: string,
    @Body() dto: UpdateJabatanTanggungjawabDto,
  ) {
    const user = this.getUser(req);

    return this.service.update(
      this.getCompanyId(req),
      jabatanId,
      id,
      user.id,
      dto,
    );
  }

  // ================= DELETE =================

  @Delete(":id")
  remove(
    @Req() req: any,
    @Param("jabatanId") jabatanId: string,
    @Param("id") id: string,
  ) {
    const user = this.getUser(req);

    return this.service.remove(
      this.getCompanyId(req),
      jabatanId,
      id,
      user.id,
    );
  }
}