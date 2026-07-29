//=====================================================================================
// D:\aruna\apps\api\src\company\documents\format-documents\format.documents.service.ts
//=====================================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { FormatDocument } from "./entities/format-document.entity";
import { AssignFormatDto } from "./dto/assign-format.dto";
import { TemplateDocument } from "../../../system/settings/templates/entities/template.entity";

@Injectable()
export class FormatDocumentsService {
  constructor(
    @InjectRepository(FormatDocument)
    private readonly repo: Repository<FormatDocument>,

    @InjectRepository(TemplateDocument)
    private readonly templateRepo: Repository<TemplateDocument>,
  ) {}

  // assign template ke company
  async assign(dto: AssignFormatDto) {
    const template = await this.templateRepo.findOne({
      where: {
        id: dto.template_id,
        is_active: true,
      },
    });
    if (!template) {
      throw new NotFoundException("Template tidak ditemukan");
    }
    const exists = await this.repo.findOne({
      where: {
        company_id: dto.company_id,
        template_id: dto.template_id,
        jenis: dto.jenis,
      },
    });
    if (exists) {
      return exists;
    }
    const format = this.repo.create({
      company_id: dto.company_id,
      template_id: dto.template_id,
      jenis: dto.jenis,        // 🔴 wajib karena NOT NULL di DB
      is_active: true,
      is_override: false,
    });
    return this.repo.save(format);
  }

  // ambil format berdasarkan company
  async findByCompany(companyId: string) {
    return this.repo.find({
      where: {
        company_id: companyId,
        is_active: true,
      },
      relations: {
        template: true,
      },
      order: {
        created_at: "DESC",
      },
    });
  }

  // nonaktifkan format
  async deactivate(id: string) {
    const format = await this.repo.findOne({
      where: { id },
    });
    if (!format) {
      throw new NotFoundException("Format tidak ditemukan");
    }
    format.is_active = false;
    return this.repo.save(format);
  }

  async reset(id: string) {
    const format = await this.repo.findOne({
      where: { id },
    });
    if (!format) {
      throw new Error("Format tidak ditemukan");
    }
    format.is_override = false;
    return this.repo.save(format);
  }
}