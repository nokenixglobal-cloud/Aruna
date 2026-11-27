import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { PricingCompanyTypeEntity } from "./entities/pricing-company-type.entity";
import { CreatePricingCompanyTypeDto } from "./dto/create-pricing-company-type.dto";
import { UpdatePricingCompanyTypeDto } from "./dto/update-pricing-company-type.dto";

@Injectable()
export class PricingCompanyTypeService {
  constructor(
    @InjectRepository(PricingCompanyTypeEntity)
    private readonly repo: Repository<PricingCompanyTypeEntity>,
  ) {}

  private calculate(data: Partial<PricingCompanyTypeEntity>) {
    const price = Number(data.price ?? 0);
    let discountRp = Number(data.discount_rp ?? 0);
    let discountPct = Number(data.discount_pct ?? 0);

    if (discountPct > 0) discountRp = Math.round(price * discountPct / 100);
    else if (discountRp > 0 && price > 0) discountPct = Number((discountRp / price * 100).toFixed(2));
    discountRp = Math.min(discountRp, price);

    return {
      discount_rp: discountRp,
      discount_pct: discountPct,
      final_price: Math.max(price - discountRp, 0),
    };
  }

  findAll(includeInactive = false) {
    return this.repo.find({
      where: includeInactive ? {} : { is_active: true },
      order: { company_type_id: "ASC", billing_cycle: "ASC" },
    });
  }

  async findOne(id: string) {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException("Harga Company Type tidak ditemukan.");
    return row;
  }

  async createOrUpdate(dto: CreatePricingCompanyTypeDto) {
    const existing = await this.repo.findOne({
      where: { company_type_id: dto.company_type_id, billing_cycle: dto.billing_cycle },
    });
    const values = { ...dto, ...this.calculate(dto) };
    if (existing) {
      await this.repo.update(existing.id, values);
      return this.findOne(existing.id);
    }
    return this.repo.save(this.repo.create(values));
  }

  async update(id: string, dto: UpdatePricingCompanyTypeDto) {
    const existing = await this.findOne(id);
    const values = { ...dto, ...this.calculate({ ...existing, ...dto }) };
    await this.repo.update(id, values);
    return this.findOne(id);
  }

  async remove(id: string) {
    const row = await this.findOne(id);
    await this.repo.remove(row);
  }
}
