//===========================================================================
// apps\api\src\productions\products\controllers\product-import.controller.ts
//===========================================================================

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Req,
  Query,
  ParseUUIDPipe,
  BadRequestException,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { RequireTenantMenuRoute } from '../../../core/authz/tenant-menu.decorator';

import { ProductImportService } from '../services/product-import.service';

@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/products')
@Controller('products/import')
export class ProductImportController {
  constructor(
    private readonly service: ProductImportService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async import(
    @UploadedFile()
    file: Express.Multer.File,

    @Req()
    req: any,

    @Query(
      'unit_uuid',
      new ParseUUIDPipe({
        optional: true,
      }),
    )
    unit_uuid?: string,

    @Query(
      'tenant_id',
      new ParseUUIDPipe({
        optional: true,
      }),
    )
    tenant_id?: string,
  ) {
    if (!unit_uuid && !tenant_id) {
      throw new BadRequestException(
        'unit_uuid atau tenant_id wajib diisi',
      );
    }

    if (unit_uuid && tenant_id) {
      throw new BadRequestException(
        'unit_uuid dan tenant_id tidak boleh dikirim bersamaan',
      );
    }

    if (
      tenant_id &&
      (
        !req?.user?.tenant_id ||
        req.user.tenant_id !== tenant_id
      )
    ) {
      throw new BadRequestException(
        'Tenant tidak valid',
      );
    }

    return this.service.import(
      file,
      req.user,
      unit_uuid,
      tenant_id,
    );
  }
}
