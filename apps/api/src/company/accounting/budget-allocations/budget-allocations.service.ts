//================================================================================================
// D:\aruna\apps\api\src\company\accounting\budget-allocations\budget-allocations.service.ts
//================================================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { BudgetAllocation } from "./entities/budget-allocation.entity";
import { CreateBudgetAllocationDto } from "./dto/create-budget-allocation.dto";
import { UpdateBudgetAllocationDto } from "./dto/update-budget-allocation.dto";

@Injectable()
export class BudgetAllocationsService {
  constructor(
    @InjectRepository(BudgetAllocation)
    private repo: Repository<BudgetAllocation>,
  ) {}

  async create(dto: CreateBudgetAllocationDto) {
    const data = this.repo.create(dto);
    return this.repo.save(data);
  }

  async findAll() {
    return this.repo.find({
      order: { created_at: "DESC" },
    });
  }

  async findByBudget(budget_id: string) {
    return this.repo.find({
      where: { budget_id },
      order: { created_at: "ASC" },
    });
  }

  async findOne(id: string) {
    const data = await this.repo.findOne({ where: { id } });

    if (!data) {
      throw new NotFoundException("Budget allocation tidak ditemukan");
    }

    return data;
  }

  async update(id: string, dto: UpdateBudgetAllocationDto) {
    const data = await this.findOne(id);
    Object.assign(data, dto);
    return this.repo.save(data);
  }

  async remove(id: string) {
    const data = await this.findOne(id);
    await this.repo.remove(data);
    return { message: "Budget allocation berhasil dihapus" };
  }
}