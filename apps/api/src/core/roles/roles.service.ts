//=========================================
// apps\api\src\core\roles\roles.service.ts
//=========================================

import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  Repository,
} from "typeorm";

import {
  RoleEntity,
} from "./entities/role.entity";

import {
  RoleScopeEntity,
} from "../role-scopes/entities/role-scope.entity";

import {
  CreateRoleDto,
} from "./dto/create-role.dto";

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly repo:
      Repository<RoleEntity>,

    @InjectRepository(RoleScopeEntity)
    private readonly scopeRepo:
      Repository<RoleScopeEntity>,
  ) {}

  // =========================================================
  // CONSTANT / SYSTEM ROLE
  // =========================================================

  private readonly protectedRoles = [
    "SUPER_ADMIN",
  ];

  private normalizeName(
    name: string,
  ) {
    return name
      .trim()
      .replace(/\s+/g, "_")
      .toUpperCase();
  }

  private isProtectedRole(
    name: string,
  ) {
    return this.protectedRoles.includes(
      this.normalizeName(name),
    );
  }

  // =========================================================
  // LIST ROLE
  // =========================================================

  async findAll(
    query?: {
      search?: string;
      scope_id?: string;
      status?: string;
    },
  ) {
    const qb =
      this.repo
        .createQueryBuilder("role")
        .leftJoinAndSelect(
          "role.scope",
          "scope",
        )
        .orderBy(
          "role.name",
          "ASC",
        );

    // -------------------------------------------------------
    // SEARCH
    // -------------------------------------------------------

    if (query?.search?.trim()) {
      qb.andWhere(
        `
        (
          LOWER(role.name) LIKE LOWER(:search)
          OR LOWER(
            COALESCE(
              role.description,
              ''
            )
          ) LIKE LOWER(:search)
        )
        `,
        {
          search:
            `%${query.search.trim()}%`,
        },
      );
    }

    // -------------------------------------------------------
    // SCOPE
    // -------------------------------------------------------

    if (
      query?.scope_id &&
      query.scope_id !== "all"
    ) {
      const scope =
        await this.scopeRepo.findOne({
          where: {
            id: query.scope_id,
          },
        });

      if (!scope) {
        throw new BadRequestException(
          "Scope role tidak valid.",
        );
      }

      qb.andWhere(
        "role.scope_id = :scopeId",
        {
          scopeId:
            query.scope_id,
        },
      );
    }

    // -------------------------------------------------------
    // STATUS
    // -------------------------------------------------------

    if (
      query?.status &&
      query.status !== "all"
    ) {
      if (
        query.status !== "active" &&
        query.status !== "inactive"
      ) {
        throw new BadRequestException(
          "Status role tidak valid.",
        );
      }

      qb.andWhere(
        "role.is_active = :active",
        {
          active:
            query.status === "active",
        },
      );
    }

    return qb.getMany();
  }

  // =========================================================
  // ROLE OPTIONS
  //
  // Scope diambil langsung dari database.
  // Tidak ada hardcode scope di service.
  // =========================================================

  async getOptions() {
    const scopes =
      await this.scopeRepo.find({
        where: {
          is_active: true,
        },
        order: {
          name: "ASC",
        },
      });

    return {
      scopes: scopes.map(
        (scope) => ({
          value: scope.id,
          label: scope.name,
          description:
            scope.description ??
            null,
        }),
      ),

      protected_roles: [
        ...this.protectedRoles,
      ],
    };
  }

  // =========================================================
  // SYSTEM ROLE OPTIONS
  // =========================================================

  async getSystemRoleOptions() {
    const roles = await this.repo
      .createQueryBuilder("role")
      .innerJoin("role.scope", "scope")
      .where("role.is_active = :active", {
        active: true,
      })
      .andWhere("scope.code = :scopeCode", {
        scopeCode: "SYSTEM",
      })
      .andWhere("scope.is_active = :scopeActive", {
        scopeActive: true,
      })
      .orderBy("role.name", "ASC")
      .select([
        "role.id",
        "role.name",
        "role.description",
      ])
      .getMany();

    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description ?? null,
    }));
  }

// =========================================================
// COMPANY ROLE OPTIONS
// =========================================================

async getCompanyOptions() {
  const scope =
    await this.scopeRepo.findOne({
      where: {
        name: "Company",
        is_active: true,
      },
    });

  if (!scope) {
    throw new NotFoundException(
      "Role scope Company tidak ditemukan.",
    );
  }

  const roles =
    await this.repo.find({
      where: {
        scope_id: scope.id,
        is_active: true,
      },
      order: {
        name: "ASC",
      },
    });

  return roles.map(
    (role) => ({
      id: role.id,
      name: role.name,
      description:
        role.description ??
        null,
    }),
  );
}

  // =========================================================
  // CREATE ROLE
  // =========================================================

  async create(
    dto: CreateRoleDto,
  ) {
    const name =
      this.normalizeName(dto.name);

    // -------------------------------------------------------
    // SUPER_ADMIN TIDAK BOLEH DIBUAT DARI MENU INI
    // -------------------------------------------------------

    if (
      this.isProtectedRole(name)
    ) {
      throw new BadRequestException(
        "SUPER_ADMIN adalah role sistem khusus dan tidak dapat dibuat dari menu ini.",
      );
    }

    // -------------------------------------------------------
    // VALIDASI SCOPE
    // -------------------------------------------------------

    const scope =
      await this.scopeRepo.findOne({
        where: {
          id: dto.scope_id,
        },
      });

    if (!scope) {
      throw new BadRequestException(
        "Scope role tidak ditemukan.",
      );
    }

    if (!scope.is_active) {
      throw new BadRequestException(
        "Scope role tidak aktif.",
      );
    }

    // -------------------------------------------------------
    // CEK NAMA ROLE
    // -------------------------------------------------------

    const exists =
      await this.repo
        .createQueryBuilder("role")
        .where(
          "LOWER(role.name) = LOWER(:name)",
          {
            name,
          },
        )
        .andWhere(
          "role.scope_id = :scopeId",
          {
            scopeId: dto.scope_id,
          },
        )
        .getOne();

    if (exists) {
      throw new ConflictException(
        "Role dengan nama tersebut sudah ada pada scope ini.",
      );
    }

    // -------------------------------------------------------
    // CREATE
    // -------------------------------------------------------

    const role =
      this.repo.create({
        name,

        description:
          dto.description?.trim() ||
          null,

        scope_id:
          dto.scope_id,

        is_active:
          dto.is_active ??
          true,
      });

    return this.repo.save(role);
  }

  // =========================================================
  // UPDATE ROLE
  // =========================================================

  async update(
    id: string,
    dto: CreateRoleDto,
  ) {
    const role =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!role) {
      throw new NotFoundException(
        "Role tidak ditemukan.",
      );
    }

    // -------------------------------------------------------
    // SUPER_ADMIN TIDAK BOLEH DIUBAH
    // -------------------------------------------------------

    if (
      this.isProtectedRole(
        role.name,
      )
    ) {
      throw new BadRequestException(
        "SUPER_ADMIN adalah role sistem khusus dan tidak dapat diubah dari menu ini.",
      );
    }

    const name =
      dto.name !== undefined
        ? this.normalizeName(
            dto.name,
          )
        : role.name;

    const scopeId =
      dto.scope_id ??
      role.scope_id;

    // -------------------------------------------------------
    // VALIDASI SCOPE
    // -------------------------------------------------------

    const scope =
      await this.scopeRepo.findOne({
        where: {
          id: scopeId,
        },
      });

    if (!scope) {
      throw new BadRequestException(
        "Scope role tidak ditemukan.",
      );
    }

    if (!scope.is_active) {
      throw new BadRequestException(
        "Scope role tidak aktif.",
      );
    }

    // -------------------------------------------------------
    // CEK DUPLIKAT NAMA
    // -------------------------------------------------------

    const duplicate =
      await this.repo
        .createQueryBuilder("role")
        .where(
          "LOWER(role.name) = LOWER(:name)",
          {
            name,
          },
        )
        .andWhere(
          "role.scope_id = :scopeId",
          {
            scopeId,
          },
        )
        .andWhere(
          "role.id != :id",
          {
            id,
          },
        )
        .getOne();

    if (duplicate) {
      throw new ConflictException(
        "Role dengan nama tersebut sudah ada pada scope ini.",
      );
    }

    // -------------------------------------------------------
    // UPDATE
    // -------------------------------------------------------

    role.name = name;

    role.description =
      dto.description !== undefined
        ? dto.description.trim() ||
          null
        : role.description;

    role.scope_id =
      scopeId;

    if (
      dto.is_active !== undefined
    ) {
      role.is_active =
        dto.is_active;
    }

    return this.repo.save(role);
  }

  // =========================================================
  // TOGGLE ACTIVE
  // =========================================================

  async toggle(
    id: string,
    isActive: boolean,
  ) {
    const role =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!role) {
      throw new NotFoundException(
        "Role tidak ditemukan.",
      );
    }

    if (
      this.isProtectedRole(
        role.name,
      )
    ) {
      throw new BadRequestException(
        "SUPER_ADMIN tidak dapat dinonaktifkan.",
      );
    }

    role.is_active =
      Boolean(isActive);

    return this.repo.save(role);
  }

  // =========================================================
  // DELETE
  // =========================================================

  async remove(
    id: string,
  ) {
    const role =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!role) {
      throw new NotFoundException(
        "Role tidak ditemukan.",
      );
    }

    if (
      this.isProtectedRole(
        role.name,
      )
    ) {
      throw new BadRequestException(
        "SUPER_ADMIN tidak dapat dihapus.",
      );
    }

    return this.repo.remove(role);
  }
}

