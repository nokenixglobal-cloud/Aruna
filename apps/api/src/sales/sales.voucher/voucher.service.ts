//=============================================================
// D:\aruna\apps\api\src\sales\sales.voucher\voucher.service.ts
//=============================================================

import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VoucherTemplate } from './entities/voucher-template.entity';
import { VoucherCode } from './entities/voucher-code.entity';

@Injectable()
export class VoucherService {
  constructor(
    @InjectRepository(VoucherTemplate)
    private templateRepo: Repository<VoucherTemplate>,
    @InjectRepository(VoucherCode)
    private codeRepo: Repository<VoucherCode>,
  ) {}

  // ==============================
  // CREATE TEMPLATE
  // ==============================
  async createTemplate(dto: any) {
    if (!dto.eventId) throw new BadRequestException('Event ID wajib ada');

    const template = this.templateRepo.create({
      event_id: dto.eventId,
      code_prefix: dto.codePrefix || '',
      number_start: dto.numberStart,
      number_end: dto.numberEnd,
      discount_type: dto.discountType,
      discount_value: dto.discountValue,
      price: dto.price,
      usage_limit: dto.usageLimit,
      usage_per_user: 1,
      valid_from: dto.validFrom,
      valid_until: dto.validUntil,
      description: dto.description,
    });

    return this.templateRepo.save(template);
  }

  // ==============================
  // GENERATE VOUCHER CODES
  // ==============================
  async generateCodes(templateId: string) {
    const template = await this.templateRepo.findOne({ where: { id: templateId } });
    if (!template) throw new BadRequestException('Template not found');

    const codes: VoucherCode[] = [];

    for (let i = template.number_start; i <= template.number_end; i++) {
      const codeStr = `${template.code_prefix}${i.toString().padStart(3, '0')}`;

      const entity = this.codeRepo.create({
        template_id: template.id,
        code: codeStr,
        total_used: 0,
        is_active: true,
        is_deleted: false,
      });

      codes.push(entity);
    }

    return this.codeRepo.save(codes);
  }

	// ==============================
	// GET TEMPLATES BY EVENT
	// ==============================
	async findByEvent(eventId: string) {
		return this.templateRepo.find({
			where: { event_id: eventId },
			order: { created_at: 'DESC' }, // kalau ada kolomnya
		});
	}

	// ==============================
	// VOUCHER EVENT
	// ==============================

	async findPublicById(id: string) {
		return this.templateRepo.findOne({
			where: { id },
			relations: ['event'], // supaya dapat nama event, kota, dll
		});
	}

  // ==============================
  // REDEEM VOUCHER
  // ==============================
  async redeem(dto: any) {
    const code = await this.codeRepo.findOne({
      where: { code: dto.code, is_active: true, is_deleted: false },
      relations: ['template'],
    });

    if (!code) throw new BadRequestException('Voucher not found');

    const now = new Date();

    if (now < code.template.valid_from || now > code.template.valid_until)
      throw new BadRequestException('Voucher expired');

    if (code.total_used >= code.template.usage_limit)
      throw new BadRequestException('Usage limit reached');

    code.total_used += 1;
    code.is_redeemed = true;
    code.redeemed_at = new Date();

    return this.codeRepo.save(code);
  }
}
