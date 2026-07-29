//======================================================================
// D:\aruna\apps\api\src\assets\asset-status\asset-status.module.ts
//======================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { AssetStatus } from "./entities/asset-status.entity";
import { AssetStatusService } from "./asset-status.service";
import { AssetStatusController } from "./asset-status.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([AssetStatus])
  ],
  controllers: [AssetStatusController],
  providers: [AssetStatusService],
})
export class AssetStatusModule {}