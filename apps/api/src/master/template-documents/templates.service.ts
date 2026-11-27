//==================================================
// apps\api\src\master\template-documents\templates.service.ts
//==================================================

import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TemplateDocument } from "./entities/template.entity";
import { CreateTemplateDto } from "./dto/create-template.dto";
import { UpdateTemplateDto } from "./dto/update-template.dto";
import * as mammoth from "mammoth";
import { randomUUID } from "crypto";
import { S3ObjectStorageService } from "../../upload/s3-object-storage.service";

@Injectable()
export class TemplatesService {
  constructor(
    @InjectRepository(TemplateDocument)
    private readonly repo: Repository<TemplateDocument>,
    private readonly s3Storage: S3ObjectStorageService,
  ) {}

  async create(dto: CreateTemplateDto, file: Express.Multer.File) {
    if (!file?.buffer?.length) throw new BadRequestException("File template kosong");
    const extension = (file.originalname.match(/\.[^.]+$/)?.[0] || "").toLowerCase();
    if (![".pdf", ".doc", ".docx"].includes(extension)) throw new BadRequestException("Format template tidak didukung");
    const filename = `template-${randomUUID()}${extension}`;
    const key = `templates/${filename}`;
    await this.s3Storage.put(key, file.buffer, file.mimetype || "application/octet-stream");
    const entity = this.repo.create({
      ...dto,
      file_path: `uploads/${key}`,
      file_name: file?.originalname,
      mime_type: file?.mimetype,
      file_size: file?.size,
    });

    return this.repo.save(entity);
  }

  async getTemplateHtml(id: string) {
    const template = await this.findOne(id);

    if (!template.file_path) return null;

    const key = this.templateKey(template.file_path);
    const object = await this.s3Storage.get(key);
    if (!object?.Body) throw new NotFoundException("File template tidak ditemukan di S3");
    const bytes = await object.Body.transformToByteArray();
    const result = await mammoth.convertToHtml({ buffer: Buffer.from(bytes) });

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
    const key = template.file_path ? this.templateKeyOrNull(template.file_path) : null;
    if (key) await this.s3Storage.delete(key);
    return this.repo.remove(template);
  }

  private templateKey(filePath: string) {
    const key = this.templateKeyOrNull(filePath);
    if (!key) throw new NotFoundException("Template belum tersimpan di S3");
    return key;
  }

  private templateKeyOrNull(filePath: string) {
    const normalized = String(filePath).replace(/\\/g, "/");
    const match = normalized.match(/(?:^|\/)uploads\/templates\/(template-[a-f0-9-]+\.(?:pdf|doc|docx))$/i);
    return match ? `templates/${match[1]}` : null;
  }

  async toggleActive(id: string) {
    const template = await this.findOne(id);
    template.is_active = !template.is_active;
    return this.repo.save(template);
  }
}
