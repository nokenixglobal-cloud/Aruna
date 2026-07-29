//==============================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\controllers\assembled-products.controller.ts
//==============================================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { AssembledProductsService } from '../services/assembled-products.service';
import { CreateAssembledProductDto } from '../dto/create-assembled-product.dto';
import { UpdateAssembledProductDto } from '../dto/update-assembled-product.dto';
import { AssembledComponentsService } from '../services/assembled-components.service';

@UseGuards(AuthGuard('jwt-user'))
@Controller('assembled-products')
export class AssembledProductsController {
  constructor(
    private readonly service: AssembledProductsService,
    private readonly componentsService: AssembledComponentsService,
  ) {}

  /* ================= LIST ================= */
  @Get()
  list(
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    if (!unit_uuid) {
      throw new BadRequestException('unit_uuid wajib');
    }

    return this.service.findAll(
      { unit_uuid },
      req.user
    );
  }

  /* ================= CREATE ================= */
  @Post()
  async create(
    @Body() dto: CreateAssembledProductDto,
    @Req() req: any,
  ) {
    try {
      return await this.service.create(dto, req.user);
    } catch (err) {
      throw new BadRequestException(
        (err as any)?.message ||
          'Gagal menyimpan produk rakitan',
      );
    }
  }

  /* ================= DETAIL ================= */
  @Get(':id')
  async detail(
    @Param('id') id: string,
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    const product = await this.service.findOne(
      id,
      req.user,
      unit_uuid,
    );

    const materials = await this.componentsService.findAll(
      id,
      req.user,
      unit_uuid,
    );

    return {
      data: {
        ...product,
        materials: materials?.data || [],
      },
    };
  }

  /* ================= UPDATE ================= */
  @Put(':id')
  update(
    @Param('id') id: string,
    @Query('unit_uuid') unit_uuid: string,
    @Body() dto: UpdateAssembledProductDto,
    @Req() req: any,
  ) {
    return this.service.update(
      id,
      dto,
      req.user,
      unit_uuid,
    );
  }

  /* ================= PUBLISH ================= */
  @Put(':id/publish')
  publish(
    @Param('id') id: string,
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    return this.service.publish(
      id,
      req.user,
      unit_uuid,
    );
  }

  /* ================= UNPUBLISH ================= */
  @Put(':id/unpublish')
  unpublish(
    @Param('id') id: string,
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    return this.service.unpublish(
      id,
      req.user,
      unit_uuid,
    );
  }

  /* ================= TOGGLE ACTIVE ================= */
  @Put(':id/toggle-active')
  toggleActive(
    @Param('id') id: string,
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    return this.service.toggleActive(
      id,
      req.user,
      unit_uuid,
    );
  }

  /* ================= DEACTIVATE ================= */
  @Put(':id/deactivate')
  deactivate(
    @Param('id') id: string,
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    return this.service.deactivate(
      id,
      req.user,
      unit_uuid,
    );
  }
  /* ================= SOFT DELETE ================= */
  @Delete(':id')
  softDelete(
    @Param('id') id: string,
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    return this.service.softDelete(
      id,
      req.user,
      unit_uuid,
    );
  }

  /* ================= HARD DELETE ================= */
  @Delete(':id/hard')
  hardDelete(
    @Param('id') id: string,
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    return this.service.hardDelete(
      id,
      req.user,
      unit_uuid,
    );
  }  
}