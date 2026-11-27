//=============================================================================
// apps\api\src\modules\inventory\stock-import-logs\stock-import-logs.module.ts 
//=============================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { StockImportLog } from "./entities/stock-import-log.entity";

import { StockImportLogsController } from "./stock-import-logs.controller";
import { StockImportLogsService } from "./stock-import-logs.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      StockImportLog,
    ]),
  ],

  controllers: [
    StockImportLogsController,
  ],

  providers: [
    StockImportLogsService,
  ],

  exports: [
    StockImportLogsService,
  ],
})
export class StockImportLogsModule {}

