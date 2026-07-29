
//=============================================
// D:\aruna\apps\api\src\events\event.module.ts
//=============================================

import { Module } from "@nestjs/common";

import { EventModule } from "./event/event.module";


@Module({
  imports: [
    EventModule,

  ],
  exports: [
    EventModule,

  ],
})
export class EventsModule {}
