//================================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\services\payment-methods.service.ts
//================================================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { PaymentMethod } from "../entities/payment-method.entity";
import { UpdatePaymentMethodDto } from "../dto/update-payment-method.dto";

@Injectable()
export class PaymentMethodsService {
  constructor(
    @InjectRepository(PaymentMethod)
    private readonly repo: Repository<PaymentMethod>,
  ) {}

  /* ================= FIND ALL ================= */

  async findAll(companyId: string) {
    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.repo.find({
      where: {
        company_id: companyId,
      },
      order: { created_at: "DESC" },
    });
  }

  /* ================= FIND ONE ================= */

  async findById(id: string, companyId: string) {
    const data = await this.repo.findOne({
      where: {
        id,
        company_id: companyId,
      },
    });

    if (!data) {
      throw new NotFoundException("Metode pembayaran tidak ditemukan");
    }

    return data;
  }

  /* ================= CREATE ================= */

  async create(payload: {
    name: string;
    type: string;
    description?: string | null;
    companyId: string;
  }) {
    if (!payload.name?.trim()) {
      throw new BadRequestException("Nama metode pembayaran wajib diisi");
    }

    if (!payload.companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    const code = payload.name
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "_")
      .replace(/^_|_$/g, "");

    const entity = this.repo.create({
      name: payload.name.trim(),
      type: payload.type,
      description: payload.description ?? undefined,
      company_id: payload.companyId,
      is_active: true,
    } as any);

    (entity as any).code = code;

    return this.repo.save(entity);
  }

  /* ================= UPDATE ================= */

  async update(
    id: string,
    dto: UpdatePaymentMethodDto,
    companyId: string,
  ) {
    const data = await this.findById(id, companyId);

    if (dto.name !== undefined) {
      if (!dto.name.trim()) {
        throw new BadRequestException("Nama metode tidak boleh kosong");
      }

      data.name = dto.name.trim();
    }

    if (dto.type !== undefined) {
      data.type = dto.type;
    }

    if (dto.description !== undefined) {
      data.description = dto.description ?? undefined;
    }

    return this.repo.save(data);
  }

  /* ================= TOGGLE ACTIVE ================= */

  async toggleActive(
    id: string,
    companyId: string,
    status: boolean,
  ) {
    const data = await this.findById(id, companyId);

    data.is_active = status;

    return this.repo.save(data);
  }

  // ================= DELETE (HARD DELETE) =================
  async remove(id: string, companyId: string) {

    const result = await this.repo.delete({
      id,
      company_id: companyId,
    });

    if (!result.affected) {
      throw new NotFoundException("Metode pembayaran tidak ditemukan");
    }

    return {
      message: "Metode pembayaran berhasil dihapus",
    };
  }
}