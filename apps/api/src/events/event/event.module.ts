//===================================================
// D:\aruna\apps\api\src\events\event\event.module.ts
//===================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Event } from "./entities/event.entity";
import { EventCategory } from "./entities/event-category.entity";

import { EventService } from "./services/event.service";
import { EventCategoryService } from "./services/event-category.service";

import { EventController } from "./controllers/event.controller";
import { EventCategoryController } from "./controllers/event-category.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Event, EventCategory])],
  controllers: [EventController, EventCategoryController],
  providers: [EventService, EventCategoryService],
  exports: [EventService],
})
export class EventModule {}
