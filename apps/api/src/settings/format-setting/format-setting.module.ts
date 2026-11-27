//==============================================================
// apps\api\src\settings\format-setting\format-setting.module.ts
//==============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { FormatSettingsController } from "../format-setting/format-settings.controller";
import { FormatSettingsService } from "../format-setting/format-settings.service";
import { FormatSettings } from "../format-setting/entities/format-settings.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FormatSettings,
    ]),
  ],
  
  controllers: [
    FormatSettingsController,
  ],

  providers: [
    FormatSettingsService,
  ],

})
export class FormatSettingModule {}