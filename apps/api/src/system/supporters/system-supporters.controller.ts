
/**
 * ================================================================
 * apps/api/src/system/supporters/system-supporters.controller.ts
 * ================================================================
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  ParseUUIDPipe,
} from "@nestjs/common";

import type { Request } from "express";

import { AdminGuard } from "../guards/admin.guard";
import { SystemSupportersService } from "./system-supporters.service";
import { CreateSystemSupporterDto } from "./dto/create-system-supporter.dto";
import { UpdateSystemSupporterDto } from "./dto/update-system-supporter.dto";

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

@Controller("/system/supporters")
@UseGuards(AdminGuard)
export class SystemSupportersController {
  constructor(
    private readonly service: SystemSupportersService,
  ) {}

  // ============================================================
  // GET ALL
  // ============================================================

  @Get()
  async findAll(@Req() req: AdminRequest) {
    return this.service.findAll(req.user);
  }

  // ============================================================
  // GET BY ID
  // ============================================================

  @Get(":id")
  async findOne(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Req() req: AdminRequest,
  ) {
    return this.service.findOne(id, req.user);
  }

  // ============================================================
  // CREATE
  // ============================================================

  @Post()
  async create(
    @Body() dto: CreateSystemSupporterDto,
    @Req() req: AdminRequest,
  ) {
    return this.service.create(dto, req.user);
  }

  // ============================================================
  // UPDATE
  // ============================================================

  @Put(":id")
  async update(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateSystemSupporterDto,
    @Req() req: AdminRequest,
  ) {
    return this.service.update(id, dto, req.user);
  }

  // ============================================================
  // TOGGLE ACTIVE STATUS
  // ============================================================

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

  // ============================================================
  // DELETE
  // ============================================================

  @Delete(":id")
  async delete(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Req() req: AdminRequest,
  ) {
    return this.service.delete(id, req.user);
  }
}
