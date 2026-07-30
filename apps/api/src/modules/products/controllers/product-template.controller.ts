//=========================================================================
// apps\api\src\modules\products\controllers\product-template.controller.ts 
//=========================================================================

import {
  Controller,
  Get,
  Res,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { AuthGuard } from '@nestjs/passport';

import { ProductTemplateService } from '../services/product-template.service';

@UseGuards(AuthGuard('jwt-user'))
@Controller('products/tools/products-template')
export class ProductTemplateController {
  constructor(
    private readonly service: ProductTemplateService,
  ) {}

  @Get()
  async download(@Res() res: Response) {
    try {
      const file = await this.service.generateTemplate(); // ✅ FIX

      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );

      res.setHeader(
        'Content-Disposition',
        'attachment; filename="template_import_produk.xlsx"',
      );

      return res.status(HttpStatus.OK).end(file); // ✅ return biar jelas lifecycle selesai
    } catch (error) {
      console.error('Download template error:', error);

      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({
          message: 'Gagal download template',
        });
    }
  }
}