//=====================================================================
// D:\aruna\apps\api\src\events\event\controllers\event-category.controller.ts
//=====================================================================

import { Controller, Post, Get, Body } from "@nestjs/common";
import { EventCategoryService } from "../services/event-category.service";
import { CreateCategoryDto } from "../dto/create-category.dto";

@Controller("event-categories")
export class EventCategoryController {
  constructor(private service: EventCategoryService) {}

  @Post()
  create(@Body() dto: CreateCategoryDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }
}
