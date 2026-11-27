//==============================================================================================
// apps\api\src\modules\assembled-products\controllers\assembled-products.controller.ts
//==============================================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';
import { RequireTenantMenuRoute } from '../../../core/authz/tenant-menu.decorator';

import { AssembledProductsService } from '../services/assembled-products.service';
import { CreateAssembledProductDto } from '../dto/create-assembled-product.dto';
import { UpdateAssembledProductDto } from '../dto/update-assembled-product.dto';
import { AssembledComponentsService } from '../services/assembled-components.service';

@UseGuards(AuthGuard('jwt-user'))
@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/assembled-products')
@Controller('assembled-products')
export class AssembledProductsController {
  constructor(
    private readonly service: AssembledProductsService,
    private readonly componentsService: AssembledComponentsService,
  ) {}

  /* =====================================================
   * LIST
   * ===================================================== */

  @Get()
  list(
    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req()
    req: any,
  ) {
    if (
      (!tenant_id && !unit_uuid) ||
      (tenant_id && unit_uuid)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return this.service.findAll(
      {
        tenant_id,
        unit_uuid,
      },
      req.user,
    );
  }

  /* =====================================================
   * CREATE
   * ===================================================== */

  @Post()
  async create(
    @Body()
    dto: CreateAssembledProductDto,

    @Req()
    req: any,
  ) {
    try {
      return await this.service.create(
        dto,
        req.user,
      );
    } catch (err) {
      throw new BadRequestException(
        (err as any)?.message ||
          'Gagal menyimpan produk rakitan',
      );
    }
  }

  /* =====================================================
   * DETAIL
   * ===================================================== */

  @Get(':id')
  async detail(
    @Param('id')
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req()
    req: any,
  ) {
    if (
      (!tenant_id && !unit_uuid) ||
      (tenant_id && unit_uuid)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return this.service.findOne(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * UPDATE
   * ===================================================== */

  @Put(':id')
  update(
    @Param('id')
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Body()
    dto: UpdateAssembledProductDto,

    @Req()
    req: any,
  ) {
    if (
      (!tenant_id && !unit_uuid) ||
      (tenant_id && unit_uuid)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return this.service.update(
      id,
      dto,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * PUBLISH
   * ===================================================== */

  @Put(':id/publish')
  publish(
    @Param('id')
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req()
    req: any,
  ) {
    if (
      (!tenant_id && !unit_uuid) ||
      (tenant_id && unit_uuid)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return this.service.publish(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * UNPUBLISH
   * ===================================================== */

  @Put(':id/unpublish')
  unpublish(
    @Param('id')
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req()
    req: any,
  ) {
    if (
      (!tenant_id && !unit_uuid) ||
      (tenant_id && unit_uuid)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return this.service.unpublish(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * TOGGLE ACTIVE
   * ===================================================== */

  @Put(':id/toggle-active')
  toggleActive(
    @Param('id')
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req()
    req: any,
  ) {
    if (
      (!tenant_id && !unit_uuid) ||
      (tenant_id && unit_uuid)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return this.service.toggleActive(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * DEACTIVATE
   * ===================================================== */

  @Put(':id/deactivate')
  deactivate(
    @Param('id')
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req()
    req: any,
  ) {
    if (
      (!tenant_id && !unit_uuid) ||
      (tenant_id && unit_uuid)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return this.service.deactivate(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * SOFT DELETE
   * ===================================================== */

  @Delete(':id')
  softDelete(
    @Param('id')
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req()
    req: any,
  ) {
    if (
      (!tenant_id && !unit_uuid) ||
      (tenant_id && unit_uuid)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return this.service.softDelete(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * HARD DELETE
   * ===================================================== */

  @Delete(':id/hard')
  hardDelete(
    @Param('id')
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req()
    req: any,
  ) {
    if (
      (!tenant_id && !unit_uuid) ||
      (tenant_id && unit_uuid)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return this.service.hardDelete(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }
}
