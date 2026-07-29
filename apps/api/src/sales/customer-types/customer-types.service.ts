//===========================================================================
// D:\aruna\apps\api\src\sales\customer-types\customer-types.service.ts
//===========================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { CustomerType } from "./entities/customer-type.entity";
import { CreateCustomerTypeDto } from "./dto/create-customer-type.dto";
import { UpdateCustomerTypeDto } from "./dto/update-customer-type.dto";

@Injectable()
export class CustomerTypesService {
  constructor(
    @InjectRepository(CustomerType)
    private repo: Repository<CustomerType>
  ) {}

  findAll(unit_uuid: string) {
    return this.repo.find({
      where: { unit_uuid },
      order: { name: "ASC" },
    });
  }

  create(dto: CreateCustomerTypeDto) {
    const data = this.repo.create(dto);
    return this.repo.save(data);
  }

  async update(dto: UpdateCustomerTypeDto) {
    await this.repo.update(dto.id, dto);
    return this.repo.findOne({ where: { id: dto.id } });
  }

  remove(id: string) {
    return this.repo.delete(id);
  }
}