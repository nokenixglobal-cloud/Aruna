//================================================================================================
// apps\api\src\modules\assembled-products\controllers\assembled-components.controller.ts
//================================================================================================

import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';
import { RequireTenantMenuRoute } from '../../../core/authz/tenant-menu.decorator';

import { AssembledComponentsService } from '../services/assembled-components.service';
import { AddAssembledComponentDto } from '../dto/add-assembled-component.dto';

@UseGuards(AuthGuard('jwt-user'))
@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/assembled-products')
@Controller('assembled-products/:assembledProductId/components')
export class AssembledComponentsController {
  constructor(
    private readonly componentsService: AssembledComponentsService,
  ) {}

  /* ================= LIST ================= */

  @Get()
  async list(
    @Param('assembledProductId') assembledProductId: string,
    @Req() req: any,
    @Query('tenant_id') tenant_id?: string,
    @Query('unit_uuid') unit_uuid?: string,
  ) {
    return this.componentsService.findAll(
      assembledProductId,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* ================= REPLACE ================= */

  @Post()
  async replace(
    @Param('assembledProductId') assembledProductId: string,
    @Body() dto: AddAssembledComponentDto[],
    @Req() req: any,
    @Query('tenant_id') tenant_id?: string,
    @Query('unit_uuid') unit_uuid?: string,
  ) {
    try {
      return await this.componentsService.replace(
        assembledProductId,
        dto,
        req.user,
        tenant_id,
        unit_uuid,
      );
    } catch (err) {
      const error = err as Error;

      throw new BadRequestException(
        error.message ||
          'Gagal menyimpan komponen produk rakitan',
      );
    }
  }
}
