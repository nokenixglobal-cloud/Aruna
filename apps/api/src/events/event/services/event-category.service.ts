//=====================================================================
// D:\aruna\apps\api\src\events\event\services\event-category.service.ts
//=====================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { EventCategory } from "../entities/event-category.entity";
import { CreateCategoryDto } from "../dto/create-category.dto";

@Injectable()
export class EventCategoryService {
  constructor(
    @InjectRepository(EventCategory)
    private repo: Repository<EventCategory>,
  ) {}

  create(dto: CreateCategoryDto) {
    return this.repo.save(dto);
  }

  findAll() {
    return this.repo.find({ where: { is_active: true } });
  }
}
