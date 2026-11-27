//=====================================================================
// apps/api/src/system/sponsors/system-sponsors.controller.ts
//=====================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from "@nestjs/common";

import { Request } from "express";

import { AdminGuard } from "../guards/admin.guard";
import { SystemSponsorsService } from "./system-sponsors.service";
import { CreateSystemSponsorDto } from "./dto/create-system-sponsor.dto";
import { UpdateSystemSponsorDto } from "./dto/update-system-sponsor.dto";

// ============================================================
// AUTHENTICATED ADMIN
// Mengikuti pola system-supporters.controller.ts
// ============================================================

interface AuthenticatedRole {
  id?: string;
  name?: string;
  scope?: string;
  level?: string;
  scope_id?: string;
  scope_code?: string;
}

interface AuthenticatedAdmin {
  id?: string;
  sub?: string;
  role?: string;
  admin_role?: string;
  level?: string;
  scope?: string;
  scope_code?: string;
  type?: string;
  isSuperAdmin?: boolean;
  roles?: Array<string | AuthenticatedRole>;
  province_id?: string | null;
  provinsi_id?: string | null;
}

interface AdminRequest extends Request {
  user?: AuthenticatedAdmin;
}

@Controller("/system/sponsors")
@UseGuards(AdminGuard)
export class SystemSponsorsController {
  constructor(
    private readonly service: SystemSponsorsService,
  ) {}

  // =====================================================
  // LIST
  // =====================================================

  @Get()
  async findAll(
    @Req() req: AdminRequest,
  ) {
    return this.service.findAll(req.user);
  }

  // =====================================================
  // FIND ONE
  // =====================================================

  @Get(":id")
  async findOne(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Req() req: AdminRequest,
  ) {
    return this.service.findOne(id, req.user);
  }

  // =====================================================
  // CREATE
  // =====================================================

  @Post()
  async create(
    @Body() dto: CreateSystemSponsorDto,
    @Req() req: AdminRequest,
  ) {
    return this.service.create(dto, req.user);
  }

  // =====================================================
  // UPDATE
  // =====================================================

  @Put(":id")
  async update(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateSystemSponsorDto,
    @Req() req: AdminRequest,
  ) {
    return this.service.update(id, dto, req.user);
  }

  // =====================================================
  // TOGGLE ACTIVE
  // =====================================================

  @Patch(":id")
  async toggle(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() body: { is_active: boolean },
    @Req() req: AdminRequest,
  ) {
    return this.service.toggle(
      id,
      body?.is_active,
      req.user,
    );
  }

  // =====================================================
  // DELETE
  // =====================================================

  @Delete(":id")
  async delete(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Req() req: AdminRequest,
  ) {
    return this.service.delete(id, req.user);
  }
}
