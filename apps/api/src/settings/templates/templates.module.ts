//===================================================================
// apps\api\src\system\system-settings\templates\templates.module.ts
//===================================================================

import { Module } from "@nestjs/common";

import { TemplatesController } from "./templates.controller";
import { TemplatesService } from "./templates.service";

@Module({
  controllers: [
    TemplatesController,
  ],

  providers: [
    TemplatesService,
  ],

  exports: [
    TemplatesService,
  ],
})
export class TemplatesModule {}