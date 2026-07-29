//=================================================================
// D:\aruna\apps\api\src\upload\event-banner\event-banner.module.ts
//=================================================================

import { Module } from "@nestjs/common";
import { EventBannerController } from "./event-banner.controller";

@Module({
  controllers: [EventBannerController],
})
export class EventBannerModule {}
