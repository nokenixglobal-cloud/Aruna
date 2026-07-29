//===============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\services\limit-approval.service.ts
//===============================================================================================

import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { LimitApproval } from "../entities/limit-approval.entity";

@Injectable()
export class LimitApprovalService {
  constructor(
    @InjectRepository(LimitApproval)
    private readonly repo: Repository<LimitApproval>,
  ) {}

  // ================= FIND ALL =================
  async findAll(companyId: string) {
    return this.repo.find({
      where: {
        company_id: companyId,
      },
      order: { nominal: "ASC" },
    });
  }

  // ================= CREATE =================
  async create(payload: {
    nominal: number;
    keterangan?: string;
    companyId: string;
  }) {
    if (!payload.nominal || payload.nominal <= 0) {
      throw new BadRequestException("Nominal tidak valid");
    }

    if (!payload.companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    const entity = this.repo.create({
      nominal: payload.nominal,
      keterangan: payload.keterangan,
      company_id: payload.companyId,
      is_active: true,
    });

    return this.repo.save(entity);
  }

  // ================= UPDATE =================
  async update(
    id: string,
    payload: {
      nominal?: number;
      keterangan?: string;
      is_active?: boolean;
      companyId: string;
    },
  ) {
    const data = await this.repo.findOne({
      where: {
        id,
        company_id: payload.companyId,
      },
    });

    if (!data) {
      throw new NotFoundException("Limit approval tidak ditemukan");
    }

    if (payload.nominal !== undefined) {
      if (payload.nominal <= 0) {
        throw new BadRequestException("Nominal tidak valid");
      }
      data.nominal = payload.nominal;
    }

    if (payload.keterangan !== undefined) {
      data.keterangan = payload.keterangan;
    }

    if (payload.is_active !== undefined) {
      data.is_active = payload.is_active;
    }

    return this.repo.save(data);
  }

  // ================= DELETE =================
  async remove(id: string, companyId: string) {
    const data = await this.repo.findOne({
      where: { id, company_id: companyId },
    });

    if (!data) {
      throw new NotFoundException("Limit approval tidak ditemukan");
    }

    // HARD DELETE
    return this.repo.delete({
      id,
      company_id: companyId,
    });
  }
}