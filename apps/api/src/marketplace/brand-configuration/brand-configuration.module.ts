//=============================================================================================
// D:\aruna\apps\api\src\marketplace\brand-configuration\brand-configuration.module.ts
//=============================================================================================

import { Module } from "@nestjs/common";
import { BrandConfigurationController } from "./brand-configuration.controller";
import { BrandConfigurationService } from "./brand-configuration.service";

@Module({
  controllers: [BrandConfigurationController],
  providers: [BrandConfigurationService],
})
export class BrandConfigurationModule {}