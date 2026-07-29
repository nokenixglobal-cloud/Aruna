//===========================================================
// D:\aruna\apps\api\src\sales\customers\customers.service.ts
//===========================================================

import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, ILike } from "typeorm";

import { Customer } from "../customers/entities/customer.entity";
import { CreateCustomerDto } from "./dto/create-customer.dto";

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private repo: Repository<Customer>
  ) {}

async findByUnit(unitId: string, search?: string) {
  const qb = this.repo.createQueryBuilder("c")
    .where("c.unit_uuid = :unitId", { unitId });

  if (search) {
    qb.andWhere(`
      LOWER(c.name) LIKE :search OR
      c.phone LIKE :search OR
      c.code LIKE :search
    `, { search: `%${search.toLowerCase()}%` });
  }

  return qb.orderBy("c.name", "ASC").limit(50).getMany();
}
  
  /* ================= GET ALL ================= */
  async findAll(params: {
    unit_uuid: string;
    search?: string;
    limit?: number;
  }) {
    const { unit_uuid, search, limit = 100 } = params;

    if (!unit_uuid) {
      throw new BadRequestException("unit_uuid wajib");
    }

    const where: any = {
      unit_uuid,
    };

    if (search) {
      where.name = ILike(`%${search}%`);
    }

    return this.repo.find({
      where,
      relations: ["customer_type"],
      order: { name: "ASC" },
      take: limit,
    });
  }

  /* ================= CREATE ================= */
  async create(dto: CreateCustomerDto) {
    if (!dto.unit_uuid) {
      throw new BadRequestException("unit_uuid wajib");
    }

    if (!dto.name || !dto.phone) {
      throw new BadRequestException("name & phone wajib");
    }

    const exists = await this.repo.findOne({
      where: {
        phone: dto.phone,
        unit_uuid: dto.unit_uuid,
      },
    });

    if (exists) {
      throw new BadRequestException("Nomor HP sudah digunakan");
    }

    const data = this.repo.create({
      ...dto,
      ...(dto.customer_type_id
        ? { customer_type_id: dto.customer_type_id }
        : {}),
    });

    return this.repo.save(data);
  }

  /* ================= TOGGLE ================= */
  async toggle(id: string, body: { is_active?: boolean }) {
    if (!id) {
      throw new BadRequestException("id wajib");
    }

    const customer = await this.repo.findOne({
      where: { id },
    });

    if (!customer) {
      throw new NotFoundException("Customer tidak ditemukan");
    }

    if ("is_active" in customer) {
      (customer as any).is_active =
        body.is_active ?? (customer as any).is_active;
    }

    return this.repo.save(customer);
  }

  /* ================= DELETE ================= */
  async remove(id: string) {
    if (!id) {
      throw new BadRequestException("id wajib");
    }

    const customer = await this.repo.findOne({
      where: { id },
    });

    if (!customer) {
      throw new NotFoundException("Customer tidak ditemukan");
    }

    return this.repo.delete(id);
  }
}