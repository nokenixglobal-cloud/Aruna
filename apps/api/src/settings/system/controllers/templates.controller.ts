//==========================================================================
// D:\aruna\apps\api\src\settings\system\controllers\templates.controller.ts
//==========================================================================

import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { TemplatesService } from '../services/templates.service';
import {
  CreateTemplateDto,
  UpdateTemplateDto,
  DeleteTemplateDto,
} from '../dto/templates.dto';

@Controller('pengaturan/system/templates')
export class TemplatesController {
  constructor(private readonly service: TemplatesService) {}

  @Post('create')
  async create(@Body() dto: CreateTemplateDto) {
    return this.service.create(dto);
  }

  @Get()
  async list(@Query('category') category?: string) {
    return this.service.getAll(category);
  }

  @Post('detail')
  async getById(@Body() body: { id: number }) {
    return this.service.getById(body.id);
  }

  @Post('update')
  async update(@Body() dto: UpdateTemplateDto) {
    return this.service.update(dto);
  }

  @Post('delete')
  async delete(@Body() dto: DeleteTemplateDto) {
    return this.service.delete(dto);
  }
}
