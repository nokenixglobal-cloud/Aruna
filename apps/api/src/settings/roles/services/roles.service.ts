//===============================================================
// D:\aruna\apps\api\src\settings\roles\services\roles.service.ts
//===============================================================

import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { RolesRepository } from '../repositories/roles.repository';

@Injectable()
export class RolesService {
  constructor(private readonly repo: RolesRepository) {}

  list(tenantId: string) {
    return this.repo.list(tenantId);
  }

  create(tenantId: string, dto: CreateRoleDto) {
    return this.repo.create(tenantId, dto);
  }

  async update(tenantId: string, id: string, dto: UpdateRoleDto) {
    const role = await this.repo.update(tenantId, id, dto);
    if (!role) throw new NotFoundException();
    return role;
  }

  async toggle(tenantId: string, id: string) {
    const role = await this.repo.toggle(tenantId, id);
    if (!role) throw new NotFoundException();
    return role;
  }

  async remove(tenantId: string, id: string) {
    const used = await this.repo.isUsed(id);
    if (used) {
      throw new ForbiddenException('Role masih digunakan');
    }

    await this.repo.remove(tenantId, id);
    return { ok: true };
  }
}
