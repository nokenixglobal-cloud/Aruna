//=======================================================================================
// apps\api\src\system\system-security\role-permissions\role-permissions.service.ts
//=======================================================================================

import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RolePermissionEntity } from "./entity/role-permission.entity";
import { CreateRolePermissionDto } from "./dto/create-role-permission.dto";

@Injectable()
export class RolePermissionsService {
  constructor(
    @InjectRepository(RolePermissionEntity)
    private readonly repo: Repository<RolePermissionEntity>,
  ) {}

  /* =========================================================
     GET ALL BY ROLE
  ========================================================= */
  async findAllByRole(role_id: string) {
    if (!role_id)
      throw new BadRequestException("role_id wajib diisi");

    return this.repo.find({
      where: { role_id },
      relations: ["permission"],
      order: {
        permission: {
          feature_key: "ASC",
          action: "ASC",
        },
      },
    });
  }

  /* =========================================================
     ASSIGN PERMISSION
  ========================================================= */
  async create(dto: CreateRolePermissionDto) {
    if (!dto.role_id || !dto.permission_id) {
      throw new BadRequestException(
        "role_id dan permission_id wajib diisi",
      );
    }

    const exists = await this.repo.findOne({
      where: {
        role_id: dto.role_id,
        permission_id: dto.permission_id,
      },
    });

    if (exists) {
      throw new ConflictException(
        "Permission sudah di-assign ke role ini",
      );
    }

    const mapping = this.repo.create({
      role_id: dto.role_id,
      permission_id: dto.permission_id,
    });

    const saved = await this.repo.save(mapping);

    return {
      message: "Permission berhasil di-assign",
      data: saved,
    };
  }

  /* =========================================================
     REMOVE BY COMPOSITE (RECOMMENDED)
  ========================================================= */
  async removeByComposite(
    role_id: string,
    permission_id: number,
  ) {
    if (!role_id || !permission_id) {
      throw new BadRequestException(
        "role_id dan permission_id wajib diisi",
      );
    }

    const existing = await this.repo.findOne({
      where: { role_id, permission_id },
    });

    if (!existing) {
      throw new NotFoundException(
        "Mapping role-permission tidak ditemukan",
      );
    }

    await this.repo.remove(existing);

    return {
      message: "Permission berhasil di-revoke",
    };
  }

  /* =========================================================
     REMOVE BY ID (LEGACY SUPPORT)
  ========================================================= */
  async remove(id: number) {
    const mapping = await this.repo.findOne({
      where: { id },
    });

    if (!mapping) {
      throw new NotFoundException(
        "Mapping tidak ditemukan",
      );
    }

    await this.repo.remove(mapping);

    return {
      message: "Mapping berhasil dihapus",
    };
  }
}