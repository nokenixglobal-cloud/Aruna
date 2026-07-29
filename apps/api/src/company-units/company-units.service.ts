//============================================================
// D:\aruna\apps\api\src\company-units\company-units.service.ts
//============================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { CompanyUnitEntity } from "./entities/company-units.entity";
import { Account } from "../company/accounting/accounting-setting/entities/accounts.entity";
import { PaymentMethod } from "../company/accounting/accounting-setting/entities/payment-method.entity";

@Injectable()
export class CompanyUnitsService {
  constructor(
    @InjectRepository(CompanyUnitEntity)
    private repo: Repository<CompanyUnitEntity>,

    @InjectRepository(Account)
    private accountRepo: Repository<Account>,

    @InjectRepository(PaymentMethod)
    private paymentMethodRepo: Repository<PaymentMethod>,
  ) {}

  // ================= RELATIONS =================
  private relations = [
    "bidang_usaha",
    "provinsi",
    "kabupaten",
    "kecamatan",
    "desa",
    "bank_accounts",
    "payment_methods",
  ];

  private mapMedia(item: any) {
    const base = process.env.APP_URL || "http://localhost:4000";

    return {
      ...item,
      unit_logo: item.unit_logo
        ? item.unit_logo.startsWith("http")
          ? item.unit_logo
          : `${base}/uploads/unit-logo/${item.unit_logo}`
        : null,

      banner: item.banner
        ? item.banner.startsWith("http")
          ? item.banner
          : `${base}/uploads/unit-banner/${item.banner}`
        : null,
    };
  }

  // ================= FIND ALL =================
  async findAll() {
    const data = await this.repo.find({
      relations: this.relations,
      order: { unit_name: "ASC" },
    });

    return data.map((item) => this.mapMedia(item));
  }

  // ================= FIND BY COMPANY =================
  async findByCompany(companyId: string) {
    const data = await this.repo.find({
      where: { company_id: companyId },
      relations: this.relations,
      order: { unit_name: "ASC" },
    });

    return data;
  }

  // ================= FIND ONE =================
  async findOne(id: string) {
    const data = await this.repo.findOne({
      where: { unit_uuid: id },
      relations: this.relations,
    });

    if (!data) {
      throw new NotFoundException("Unit usaha tidak ditemukan");
    }

    return this.mapMedia(data);
  }

  // ================= CREATE =================
  async create(payload: Partial<CompanyUnitEntity>) {
    const data = this.repo.create(payload);
    return await this.repo.save(data);
  }

  // ================= UPDATE =================
  async update(id: string, payload: any = {}) {
    const existing = await this.repo.findOne({
      where: { unit_uuid: id },
      relations: ["bank_accounts", "payment_methods"],
    });

    if (!existing) {
      throw new NotFoundException("Unit usaha tidak ditemukan");
    }

    // BANK
    const bankIds =
      payload?.bank_accounts ??
      payload?.["bank_accounts[]"] ??
      [];

    // PAYMENT
    const paymentIds =
      payload?.payment_methods ??
      payload?.["payment_methods[]"] ??
      [];

    delete payload.bank_accounts;
    delete payload["bank_accounts[]"];
    delete payload.payment_methods;
    delete payload["payment_methods[]"];
    const updated = this.repo.merge(existing, payload);

    // BANK ACCOUNTS
    const bankArray = (Array.isArray(bankIds) ? bankIds : [bankIds])
      .filter(Boolean)
      .map((item) =>
        typeof item === "object" ? item.id : item
      );

    updated.bank_accounts = bankArray.length
      ? await this.accountRepo.find({
          where: { id: In(bankArray) },
        })
      : [];

    // PAYMENT METHODS
    const paymentArray = (Array.isArray(paymentIds) ? paymentIds : [paymentIds])
      .filter(Boolean)
      .map((item) =>
        typeof item === "object" ? item.id : item
      );

    updated.payment_methods = paymentArray.length
      ? await this.paymentMethodRepo.find({
          where: { id: In(paymentArray) },
        })
      : [];

    const saved = await this.repo.save(updated);
    return this.mapMedia(saved);
  }
  
  // ================= DELETE =================
  async remove(id: string) {
    const existing = await this.findOne(id);

    await this.repo.remove(existing);

    return {
      message: "Unit usaha berhasil dihapus",
    };
  }
}