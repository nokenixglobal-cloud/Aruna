// ==========================================================
// apps/api/src/system/approval-config/approval-config.controller.ts
// ==========================================================

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';

import {
  ApprovalConfigService,
} from './approval-config.service';

import {
  UpdateApprovalConfigDto,
} from './dto/update-approval-config.dto';

import {
  AdminGuard,
} from '../guards/admin.guard';


@UseGuards(
  AuthGuard('jwt-admin'),
  AdminGuard,
)
@Controller('system/approval-config')
export class ApprovalConfigController {

  constructor(
    private readonly service:
      ApprovalConfigService,
  ) {}


  // ========================================================
  // LIST GLOBAL CONFIGURATION
  //
  // GET /system/approval-config
  //
  // Mengambil seluruh konfigurasi approval GLOBAL.
  // ========================================================

  @Get()
  list() {

    return this.service.list();
  }


  // ========================================================
  // DETAIL BY MENU
  //
  // GET /system/approval-config/:menuId
  // ========================================================

  @Get(':menuId')
  detail(
    @Param('menuId')
    menuId: string,
  ) {

    if (!menuId) {

      throw new BadRequestException(
        'Menu ID wajib diisi',
      );
    }


    return this.service.detail(
      menuId,
    );
  }


  // ========================================================
  // CREATE / UPDATE
  //
  // PUT /system/approval-config/:menuId
  //
  // Mengatur capability approval global.
  //
  // Body:
  //
  // {
  //   "support_approval": true,
  //   "workflow_mode": "SEQ"
  // }
  // ========================================================

  @Put(':menuId')
  upsert(
    @Param('menuId')
    menuId: string,

    @Body()
    dto: UpdateApprovalConfigDto,
  ) {

    if (!menuId) {

      throw new BadRequestException(
        'Menu ID wajib diisi',
      );
    }


    return this.service.upsert(
      menuId,
      dto,
    );
  }


  // ========================================================
  // ENABLE
  //
  // POST /system/approval-config/:menuId/enable
  //
  // Mengaktifkan capability approval.
  // ========================================================

  @Post(':menuId/enable')
  enable(
    @Param('menuId')
    menuId: string,
  ) {

    if (!menuId) {

      throw new BadRequestException(
        'Menu ID wajib diisi',
      );
    }


    return this.service.enable(
      menuId,
    );
  }


  // ========================================================
  // DISABLE
  //
  // POST /system/approval-config/:menuId/disable
  //
  // Menonaktifkan capability approval.
  // ========================================================

  @Post(':menuId/disable')
  disable(
    @Param('menuId')
    menuId: string,
  ) {

    if (!menuId) {

      throw new BadRequestException(
        'Menu ID wajib diisi',
      );
    }


    return this.service.disable(
      menuId,
    );
  }


  // ========================================================
  // DELETE
  //
  // DELETE /system/approval-config/:id
  //
  // Menghapus konfigurasi GLOBAL.
  // ========================================================

  @Delete(':id')
  remove(
    @Param('id')
    id: string,
  ) {

    if (!id) {

      throw new BadRequestException(
        'Approval config ID wajib diisi',
      );
    }


    return this.service.remove(
      id,
    );
  }
}