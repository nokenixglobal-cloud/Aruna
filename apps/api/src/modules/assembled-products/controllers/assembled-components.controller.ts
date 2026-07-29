//================================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\controllers\assembled-components.controller.ts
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

import { AssembledComponentsService } from '../services/assembled-components.service';
import { AddAssembledComponentDto } from '../dto/add-assembled-component.dto';

@UseGuards(AuthGuard('jwt-user'))
@Controller('assembled-products/:assembledProductId/components')
export class AssembledComponentsController {
  constructor(
    private readonly componentsService: AssembledComponentsService,
  ) {}

  /* ================= LIST ================= */
  @Get()
  async list(
    @Param('assembledProductId') assembledProductId: string,
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    return this.componentsService.findAll(
      assembledProductId,
      req.user,
      unit_uuid,
    );
  }

  /* ================= REPLACE ================= */
  @Post()
  async replace(
    @Param('assembledProductId') assembledProductId: string,
    @Query('unit_uuid') unit_uuid: string,
    @Body() dto: AddAssembledComponentDto[],
    @Req() req: any,
  ) {
    try {
      return await this.componentsService.replace(
        assembledProductId,
        dto,
        req.user,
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