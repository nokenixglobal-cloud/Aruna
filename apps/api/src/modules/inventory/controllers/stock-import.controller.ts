//===============================================================================
// D:\aruna\apps\api\src\modules\inventory\controllers\stock-import.controller.ts
//===============================================================================

import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Body,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StockImportService } from '../services/stock-import.service';
import { InventoryGuard } from '../guards/inventory.guard';

@Controller('inventory/stock-import')
@UseGuards(InventoryGuard)
export class StockImportController {
  constructor(private readonly service: StockImportService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  import(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
  ) {
    return this.service.import(file, body);
  }
}
