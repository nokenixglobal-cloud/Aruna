//===========================================================
// D:\aruna\apps\api\src\assets\asset-pic\asset-pic.module.ts
//===========================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { AssetPic } from "./entities//asset-pic.entity";
import { AssetPicService } from "./asset-pic.service";
import { AssetPicController } from "./asset-pic.controller";

@Module({
  imports: [TypeOrmModule.forFeature([AssetPic])],
  controllers: [AssetPicController],
  providers: [AssetPicService],
})
export class AssetPicModule {}