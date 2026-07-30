//==============================================================
// apps\api\src\system\system-security\roles\roles.service.ts
//==============================================================

import {
  Injectable,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RoleEntity } from "./entity/role.entity";
import { CreateRoleDto } from "./dto/create-role.dto";

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(RoleEntity)
    private repo: Repository<RoleEntity>
  ) {}

	findAll() {
		return this.repo.find({
			order: { name: "ASC" },
		});
	}

  async create(dto: CreateRoleDto) {
    const exists = await this.repo.findOne({
      where: { name: dto.name },
    });

    if (exists)
      throw new ConflictException("Role sudah ada");

    const role = this.repo.create({
      ...dto,
      scope: "system",
      tenant_id: null,
    });

    return this.repo.save(role);
  }

  async remove(id: string) {
    const role = await this.repo.findOne({ where: { id } });

    if (!role)
      throw new NotFoundException("Role tidak ditemukan");

    return this.repo.remove(role);
  }
}