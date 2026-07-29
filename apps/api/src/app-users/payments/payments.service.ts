//================================================================
// D:\aruna\apps\api\src\app-users\payments\payments.service.ts
//================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UserPaymentMethod } from "./entities/user-payment-method.entity";
import { CreatePaymentMethodDto } from "./dto/create-payment-method.dto";
import { UpdatePaymentMethodDto } from "./dto/update-payment-method.dto";

type PaymentOwnerContext = {
  ownerType: "user" | "company";
  ownerId: string;
  createdBy: string;
};

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(UserPaymentMethod)
    private readonly repo: Repository<UserPaymentMethod>
  ) {}

  // ============================================================
  // FIND ALL (MARKETPLACE USER / COMPANY)
  // ============================================================
  findAll(owner: PaymentOwnerContext) {
    return this.repo
      .createQueryBuilder("pm")
      .where("pm.user_id = :userId", {
        userId: owner.createdBy, // ← USER LOGIN (JWT)
      })
      .andWhere("pm.metadata ->> 'owner_type' = :ownerType", {
        ownerType: owner.ownerType,
      })
      .andWhere("pm.metadata ->> 'owner_id' = :ownerId", {
        ownerId: owner.ownerId,
      })
      .orderBy("pm.created_at", "DESC")
      .getMany();
  }


  // ============================================================
  // CREATE PAYMENT METHOD
  // ============================================================
  async create(owner: PaymentOwnerContext, dto: CreatePaymentMethodDto) {
    const item = this.repo.create({
      user_id: owner.createdBy, // siapa yang melakukan aksi
      payment_type: dto.payment_type || "bank",
      provider: dto.provider,
      account_name: dto.account_name,
      account_number: dto.account_number,
      metadata: {
        ...(dto.metadata || {}),
        owner_type: owner.ownerType,
        owner_id: owner.ownerId,
      },
      ...(dto.expiry_date && {
        expiry_date: new Date(dto.expiry_date),
      }),
    });

    return this.repo.save(item);
  }

  // ============================================================
  // UPDATE PAYMENT METHOD
  // ============================================================
  async update(
    id: string,
    owner: PaymentOwnerContext,
    dto: UpdatePaymentMethodDto
  ) {
    const item = await this.findOwned(id, owner);

    await this.repo.update(item.id, {
      ...dto,
      expiry_date: dto.expiry_date
        ? new Date(dto.expiry_date)
        : undefined,
    });

    return this.repo.findOneBy({ id: item.id });
  }

  // ============================================================
  // ACTIVATE / DEACTIVATE
  // ============================================================
  async setActive(
    id: string,
    owner: PaymentOwnerContext,
    isActive: boolean
  ) {
    const item = await this.findOwned(id, owner);
    await this.repo.update(item.id, { is_active: isActive });
    return this.repo.findOneBy({ id: item.id });
  }

  // ============================================================
  // SOFT DELETE
  // ============================================================
  async softDelete(id: string, owner: PaymentOwnerContext) {
    const item = await this.findOwned(id, owner);
    await this.repo.update(item.id, { is_active: false });
    return { success: true };
  }

  // ============================================================
  // HARD DELETE (PERMANENT)
  // ============================================================
  async hardDelete(id: string, owner: PaymentOwnerContext) {
    const item = await this.findOwned(id, owner);
    await this.repo.delete(item.id);
    return { success: true };
  }

  // ============================================================
  // OWNERSHIP GUARD (SECURITY CORE)
  // ============================================================
  private async findOwned(id: string, owner: PaymentOwnerContext) {
    const item = await this.repo.findOneBy({ id });
    if (!item) {
      throw new NotFoundException("Payment method not found");
    }

    const meta = item.metadata || {};

    // company mode
    if (owner.ownerType === "company") {
      if (
        meta.owner_type !== "company" ||
        meta.owner_id !== owner.ownerId
      ) {
        throw new NotFoundException("Access denied");
      }
    }
    // user marketplace mode
    else {
      if (
        meta.owner_type !== "user" ||
        meta.owner_id !== owner.ownerId
      ) {
        throw new NotFoundException("Access denied");
      }
    }

    return item;
  }
}
