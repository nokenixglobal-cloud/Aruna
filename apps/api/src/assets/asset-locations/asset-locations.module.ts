//=======================================================================
// D:\aruna\apps\api\src\assets\asset-locations\asset-locations.module.ts
//=======================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { AssetLocation } from "./entities/asset-location.entity";
import { AssetLocationsService } from "./asset-locations.service";
import { AssetLocationsController } from "./asset-locations.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([AssetLocation]),
  ],
  controllers: [AssetLocationsController],
  providers: [AssetLocationsService],
  exports: [AssetLocationsService],
})
export class AssetLocationsModule {}