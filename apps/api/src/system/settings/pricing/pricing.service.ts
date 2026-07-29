// ================================================================
// D:\aruna\apps\api\src\system\settings\pricing\pricing.service.ts
// ================================================================

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { PricingBidangUsaha } from './entities/pricing.entity';
import { CreatePricingDto } from './dto/create-pricing.dto';
import { UpdatePricingDto } from './dto/update-pricing.dto';

@Injectable()
export class PricingService {
  constructor(
    @InjectRepository(PricingBidangUsaha)
    private readonly repo: Repository<PricingBidangUsaha>,
  ) {}

  private calculate(dto: Partial<PricingBidangUsaha>) {
    const price = dto.price ?? 0;
    let discountRp = dto.discount_rp ?? 0;
    let discountPct = Number(dto.discount_pct ?? 0);

    if (discountPct > 0 && price > 0) {
      discountRp = Math.round((discountPct / 100) * price);
    } else if (discountRp > 0 && price > 0) {
      discountPct = Number(((discountRp / price) * 100).toFixed(2));
    }

    return {
      discount_rp: discountRp,
      discount_pct: discountPct,
      final_price: Math.max(price - discountRp, 0),
    };
  }

  findAll() {
    return this.repo.find({ order: { created_at: 'ASC' } });
  }

  async createOrUpdate(dto: CreatePricingDto) {
    const calc = this.calculate(dto);
    const payload = { ...dto, ...calc };

    const existing = await this.repo.findOne({
      where: { bidang_usaha_kode: dto.bidang_usaha_kode },
    });

    if (existing) {
      await this.repo.update({ id: existing.id }, payload);
      return this.repo.findOne({ where: { id: existing.id } });
    }

    return this.repo.save(this.repo.create(payload));
  }

  async updateById(id: string, dto: UpdatePricingDto) {
    const existing = await this.repo.findOne({ where: { id } });
    if (!existing) throw new NotFoundException('Pricing tidak ditemukan');

    const calc = this.calculate({ ...existing, ...dto });

    await this.repo.update({ id }, { ...dto, ...calc });
    return this.repo.findOne({ where: { id } });
  }
  
  async findOneById(id: string) {
    const data = await this.repo.findOne({ where: { id } });
    if (!data) throw new NotFoundException('Pricing tidak ditemukan');
    return data;
  }

  async remove(id: string) {
    const existing = await this.repo.findOne({ where: { id } });
    if (!existing) throw new NotFoundException('Pricing tidak ditemukan');

    await this.repo.delete({ id });
  }
}
