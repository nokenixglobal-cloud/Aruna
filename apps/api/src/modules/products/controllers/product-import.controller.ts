//================================================================================
// D:\aruna\apps\api\src\modules\products\controllers\product-import.controller.ts
//================================================================================

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Req,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProductImportService } from '../services/product-import.service';

@Controller('products/import')
export class ProductImportController {
  constructor(private readonly service: ProductImportService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async import(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
    @Query('unit_uuid') unit_uuid: string, // ✅ TAMBAH
  ) {
    return this.service.import(file, req.user, unit_uuid);
  }
}