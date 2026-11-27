import { BadRequestException, Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

export type FeeMethod = "PERCENTAGE" | "FIXED" | "COMBINED";
export interface MarketplaceCategoryFee {
  category_id: string;
  percentage_rate: number;
}
export interface MarketplaceFeeSettings {
  id: number;
  is_enabled: boolean;
  calculation_method: FeeMethod;
  percentage_rate: string;
  fixed_amount: string;
  fee_payer: "SELLER";
  calculation_basis: "PRODUCT_SUBTOTAL_AFTER_DISCOUNT";
  charge_per_seller_order: boolean;
  category_rates: MarketplaceCategoryFee[];
  updated_at: Date;
}

export interface MarketplaceFeeLine {
  category_id?: string | null;
  subtotal: number;
}

@Injectable()
export class MarketplaceFeesService {
  constructor(private readonly dataSource: DataSource) {}

  async getSettings(): Promise<MarketplaceFeeSettings> {
    await this.dataSource.query(
      `INSERT INTO marketplace.marketplace_fee_settings (id)
       VALUES (1) ON CONFLICT (id) DO NOTHING`,
    );
    const result = await this.dataSource.query(
      `SELECT id, is_enabled, calculation_method, percentage_rate,
              fixed_amount, fee_payer, calculation_basis,
              charge_per_seller_order, category_rates, updated_at
       FROM marketplace.marketplace_fee_settings WHERE id = 1`,
    );
    return result[0];
  }

  async calculateFee(lines: MarketplaceFeeLine[], includeFixedFee = true) {
    const settings = await this.getSettings();
    const subtotal = lines.reduce((sum, line) => sum + Math.max(0, Number(line.subtotal) || 0), 0);
    if (!settings.is_enabled || subtotal <= 0) {
      return { fee_amount: 0, subtotal, fee_payer: "SELLER" as const, enabled: Boolean(settings.is_enabled) };
    }

    const categoryRates = new Map(
      (Array.isArray(settings.category_rates) ? settings.category_rates : []).map((rule): [string, number] => [
        String(rule.category_id), Number(rule.percentage_rate),
      ]),
    );
    const percentageFee = lines.reduce((sum, line) => {
      const lineSubtotal = Math.max(0, Number(line.subtotal) || 0);
      const categoryRate = line.category_id ? categoryRates.get(String(line.category_id)) : undefined;
      const rate = categoryRate !== undefined && Number.isFinite(categoryRate)
        ? categoryRate
        : Number(settings.percentage_rate) || 0;
      return sum + lineSubtotal * rate / 100;
    }, 0);
    const fixedFee = (settings.calculation_method === "FIXED" || settings.calculation_method === "COMBINED")
      && (settings.charge_per_seller_order || includeFixedFee)
      ? (Number(settings.fixed_amount) || 0)
      : 0;
    const fee = settings.calculation_method === "FIXED"
      ? fixedFee
      : settings.calculation_method === "COMBINED"
        ? percentageFee + fixedFee
        : percentageFee;
    return {
      fee_amount: Math.round(fee),
      subtotal,
      fee_payer: "SELLER" as const,
      enabled: true,
    };
  }

  async updateSettings(payload: Partial<MarketplaceFeeSettings>) {
    const method = payload.calculation_method ?? "PERCENTAGE";
    const percentage = Number(payload.percentage_rate ?? 0);
    const fixed = Number(payload.fixed_amount ?? 0);
    const categoryRates = payload.category_rates ?? [];

    if (!["PERCENTAGE", "FIXED", "COMBINED"].includes(method)) {
      throw new BadRequestException("Metode biaya admin tidak valid.");
    }
    if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
      throw new BadRequestException("Persentase harus antara 0 sampai 100.");
    }
    if (!Number.isFinite(fixed) || fixed < 0) {
      throw new BadRequestException("Biaya tetap harus bernilai minimal 0.");
    }
    if (!Array.isArray(categoryRates)) {
      throw new BadRequestException("Tarif khusus kategori tidak valid.");
    }
    const categoryIds = categoryRates.map((rule) => String(rule.category_id ?? ""));
    if (new Set(categoryIds).size !== categoryIds.length) {
      throw new BadRequestException("Kategori tidak boleh dipilih lebih dari satu kali.");
    }
    for (const rule of categoryRates) {
      const rate = Number(rule.percentage_rate);
      if (!rule.category_id || !Number.isFinite(rate) || rate < 0 || rate > 100) {
        throw new BadRequestException("Tarif kategori harus memiliki kategori dan persentase 0 sampai 100.");
      }
    }
    if (categoryIds.length) {
      const found = await this.dataSource.query(
        `SELECT id FROM master.product_categories
         WHERE id = ANY($1::uuid[]) AND is_active = true AND deleted_at IS NULL`,
        [categoryIds],
      );
      if (found.length !== categoryIds.length) {
        throw new BadRequestException("Ada kategori yang tidak tersedia atau sudah dinonaktifkan.");
      }
    }

    await this.dataSource.query(
      `INSERT INTO marketplace.marketplace_fee_settings
        (id, is_enabled, calculation_method, percentage_rate, fixed_amount,
         fee_payer, calculation_basis, charge_per_seller_order, category_rates, updated_at)
       VALUES (1, $1, $2, $3, $4, 'SELLER', 'PRODUCT_SUBTOTAL_AFTER_DISCOUNT', $5, $6::jsonb, now())
       ON CONFLICT (id) DO UPDATE SET
         is_enabled = EXCLUDED.is_enabled,
         calculation_method = EXCLUDED.calculation_method,
         percentage_rate = EXCLUDED.percentage_rate,
         fixed_amount = EXCLUDED.fixed_amount,
         fee_payer = 'SELLER',
         calculation_basis = 'PRODUCT_SUBTOTAL_AFTER_DISCOUNT',
         charge_per_seller_order = EXCLUDED.charge_per_seller_order,
         category_rates = EXCLUDED.category_rates,
         updated_at = now()`,
      [
        payload.is_enabled ?? false,
        method,
        percentage,
        fixed,
        payload.charge_per_seller_order ?? true,
        JSON.stringify(categoryRates),
      ],
    );
    return this.getSettings();
  }
}

