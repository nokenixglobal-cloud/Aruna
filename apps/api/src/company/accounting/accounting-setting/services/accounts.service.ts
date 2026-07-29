//=========================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\services\accounts.service.ts
//=========================================================================================

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Account } from "../entities/accounts.entity";
import { CreateAccountDto } from "../dto/create-account.dto";
import { UpdateAccountDto } from "../dto/update-account.dto";

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(Account)
    private readonly repo: Repository<Account>,
  ) {}

  // ================= CREATE =================
  create(dto: CreateAccountDto, companyId: string) {
    const account = this.repo.create({
      companyId,
      accountType: dto.accountType,
      accountName: dto.accountName,
      accountCode: dto.accountCode,
      accountHolderName: dto.accountHolderName,
      bankName: dto.bankName,
      accountNumber: dto.accountNumber,
      bankLogo: dto.bankLogo,
      description: dto.description,
      isActive: true,
    });

    return this.repo.save(account);
  }

  // ================= FIND ALL =================
  findAll(companyId: string) {
    return this.repo.find({
      where: { companyId },
      order: { accountName: "ASC" },
    });
  }

  // ================= FIND ONE =================
  async findOne(id: string, companyId: string) {
    const account = await this.repo.findOne({
      where: { id, companyId },
    });

    if (!account) {
      throw new NotFoundException("Account tidak ditemukan");
    }

    return account;
  }

  // ================= UPDATE =================
  async update(id: string, companyId: string, dto: UpdateAccountDto) {
    const account = await this.findOne(id, companyId);

    // proteksi agar companyId tidak bisa diubah
    delete (dto as any).companyId;

    Object.assign(account, dto);

    return this.repo.save(account);
  }

  // ================= TOGGLE ACTIVE =================
  async toggleActive(
    id: string,
    companyId: string,
    isActive: boolean,
    password: string,
  ) {
    if (!password) {
      throw new ForbiddenException("Password wajib diisi");
    }

    const account = await this.repo.findOne({
      where: { id, companyId },
    });

    if (!account) {
      throw new NotFoundException("Account tidak ditemukan");
    }

    account.isActive = isActive;

    await this.repo.save(account);

    return { success: true };
  }

  // ================= DELETE =================
  async remove(
    id: string,
    companyId: string,
    password: string,
  ) {
    if (!password) {
      throw new ForbiddenException("Password wajib diisi");
    }

    const account = await this.repo.findOne({
      where: { id, companyId },
    });

    if (!account) {
      throw new NotFoundException("Account tidak ditemukan");
    }

    await this.repo.remove(account);

    return { success: true };
  }
}