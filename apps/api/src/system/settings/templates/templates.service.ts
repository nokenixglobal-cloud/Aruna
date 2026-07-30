//==================================================
// apps\api\src\system\settings\templates\templates.service.ts
//==================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TemplateDocument } from "./entities/template.entity";
import { CreateTemplateDto } from "./dto/create-template.dto";
import { UpdateTemplateDto } from "./dto/update-template.dto";
import * as mammoth from "mammoth";
import * as fs from "fs";

@Injectable()
export class TemplatesService {
  constructor(
    @InjectRepository(TemplateDocument)
    private readonly repo: Repository<TemplateDocument>,
  ) {}

  async create(dto: CreateTemplateDto, file: Express.Multer.File) {
    const entity = this.repo.create({
      ...dto,
      file_path: file?.path,
      file_name: file?.originalname,
      mime_type: file?.mimetype,
      file_size: file?.size,
    });

    return this.repo.save(entity);
  }

  async getTemplateHtml(id: string) {
    const template = await this.findOne(id);

    if (!template.file_path) return null;

    const result = await mammoth.convertToHtml({
      path: template.file_path,
    });

    return {
      html: result.value,
    };
  }
  
  async findAll() {
    const data = await this.repo.find({
      order: { created_at: "DESC" },
    });

    return data.map((item) => ({
      ...item,
      file_url: item.file_path
        ? `${process.env.BASE_URL}/${item.file_path.replace(/\\/g, "/")}`
        : null,
    }));
  }

  async findOne(id: string) {
    const data = await this.repo.findOne({ where: { id } });
    if (!data) throw new NotFoundException("Template tidak ditemukan");
    return data;
  }

  async update(id: string, dto: UpdateTemplateDto) {
    const template = await this.findOne(id);
    Object.assign(template, dto);
    return this.repo.save(template);
  }

  async remove(id: string) {
    const template = await this.findOne(id);
    return this.repo.remove(template);
  }

  async toggleActive(id: string) {
    const template = await this.findOne(id);
    template.is_active = !template.is_active;
    return this.repo.save(template);
  }
}