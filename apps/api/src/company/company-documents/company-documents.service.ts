import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyDocument } from './entities/company-document.entity';

export const COMPANY_DOCUMENT_CATEGORIES = ['administratif', 'operasional', 'template'] as const;
export type CompanyDocumentCategory = (typeof COMPANY_DOCUMENT_CATEGORIES)[number];

@Injectable()
export class CompanyDocumentsService {
  constructor(@InjectRepository(CompanyDocument) private readonly repo: Repository<CompanyDocument>) {}

  async list(companyId: string, category?: string, search?: string) {
    const query = this.repo.createQueryBuilder('document').where('document.company_id = :companyId', { companyId });
    if (category) {
      this.assertCategory(category);
      query.andWhere('document.category = :category', { category });
    }
    if (search?.trim()) {
      query.andWhere('(document.title ILIKE :search OR document.description ILIKE :search OR document.original_filename ILIKE :search)', { search: `%${search.trim()}%` });
    }
    return query.orderBy('document.updated_at', 'DESC').getMany();
  }

  async create(companyId: string, input: Partial<CompanyDocument>) {
    this.validate(input);
    return this.repo.save(this.repo.create({
      company_id: companyId,
      format_id: null,
      category: input.category!,
      title: input.title!.trim(),
      description: input.description?.trim() || null,
      file_url: input.file_url!,
      original_filename: input.original_filename!,
      mime_type: input.mime_type!,
      file_size: String(input.file_size ?? 0),
      status: 'aktif',
      source: 'custom',
    }));
  }

  async update(companyId: string, id: string, input: Partial<CompanyDocument>) {
    const document = await this.findOne(companyId, id);
    if (input.category !== undefined) {
      this.assertCategory(input.category);
      document.category = input.category;
    }
    if (input.title !== undefined) {
      const title = input.title.trim();
      if (!title) throw new BadRequestException('Nama dokumen wajib diisi.');
      document.title = title;
    }
    if (input.description !== undefined) document.description = input.description?.trim() || null;
    if (input.file_url !== undefined) {
      if (!input.file_url || !input.original_filename || !input.mime_type) throw new BadRequestException('Informasi file dokumen tidak lengkap.');
      document.file_url = input.file_url;
      document.original_filename = input.original_filename;
      document.mime_type = input.mime_type;
      document.file_size = String(input.file_size ?? 0);
    }
    return this.repo.save(document);
  }

  async remove(companyId: string, id: string) {
    const document = await this.findOne(companyId, id);
    await this.repo.remove(document);
    return { success: true };
  }

  private async findOne(companyId: string, id: string) {
    const document = await this.repo.findOne({ where: { id, company_id: companyId } });
    if (!document) throw new NotFoundException('Dokumen perusahaan tidak ditemukan.');
    return document;
  }

  private validate(input: Partial<CompanyDocument>) {
    if (!input.category) throw new BadRequestException('Kategori dokumen wajib dipilih.');
    this.assertCategory(input.category);
    if (!input.title?.trim()) throw new BadRequestException('Nama dokumen wajib diisi.');
    if (!input.file_url || !input.original_filename || !input.mime_type) throw new BadRequestException('File dokumen wajib diunggah.');
  }

  private assertCategory(category: string): asserts category is CompanyDocumentCategory {
    if (!COMPANY_DOCUMENT_CATEGORIES.includes(category as CompanyDocumentCategory)) throw new BadRequestException('Kategori dokumen tidak valid.');
  }
}
