/**
 * ================================================================
 * apps/api/src/system/supporters/system-supporters.service.ts
 * ================================================================
 */

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import { Repository, IsNull } from "typeorm";

import { SystemSupporterEntity } from "./entities/system-supporters.entity";
import { CreateSystemSupporterDto } from "./dto/create-system-supporter.dto";
import { UpdateSystemSupporterDto } from "./dto/update-system-supporter.dto";
import { Provinsi } from "../../wilayah/entities/provinsi.entity";

interface AuthenticatedRole {
  id?: string;
  name?: string;
  scope?: string;
  level?: string;
  scope_id?: string;
  scope_code?: string;
}

interface AuthenticatedAdmin {
  id?: string;
  sub?: string;
  role?: string;
  admin_role?: string;
  level?: string;
  scope?: string;
  scope_code?: string;
  type?: string;
  isSuperAdmin?: boolean;
  roles?: Array<string | AuthenticatedRole>;
  province_id?: string | null;
  provinsi_id?: string | null;
}

interface AdminContext {
  isSuperAdmin: boolean;
  provinceId: string | null;
  canChooseProvince: boolean;
}

@Injectable()
export class SystemSupportersService {
  constructor(
    @InjectRepository(SystemSupporterEntity)
    private readonly repo: Repository<SystemSupporterEntity>,

    @InjectRepository(Provinsi)
    private readonly provinsiRepo: Repository<Provinsi>,
  ) {}

  // ============================================================
  // ADMIN CONTEXT
  // ============================================================

  private getAdminContext(
    admin?: AuthenticatedAdmin,
  ): AdminContext {
    if (!admin) {
      throw new ForbiddenException(
        "Sesi administrator tidak ditemukan.",
      );
    }

    const roles = Array.isArray(admin.roles)
      ? admin.roles
      : [];

    const isSuperAdmin = roles.some((item) => {
      if (typeof item === "string") {
        return false;
      }

      return (
        item?.name?.trim().toLowerCase() === "super_admin" &&
        item?.scope?.trim().toLowerCase() === "system" &&
        item?.level?.trim().toLowerCase() === "super_admin"
      );
    });

    const provinceValue =
      admin.province_id ?? admin.provinsi_id ?? null;

    const provinceId =
      typeof provinceValue === "string" && provinceValue.trim()
        ? provinceValue.trim()
        : null;

    return {
      isSuperAdmin,
      provinceId,
      canChooseProvince: isSuperAdmin,
    };
  }

  private normalizeProvinceId(
    provinceId: string | null | undefined,
  ): string | null {
    if (provinceId == null) {
      return null;
    }

    if (typeof provinceId !== "string") {
      throw new BadRequestException(
        "ID provinsi tidak valid.",
      );
    }

    const normalized = provinceId.trim();

    return normalized || null;
  }

  private assertProvinceAllowed(
    requestedProvinceId: string | null,
    admin?: AuthenticatedAdmin,
  ): AdminContext {
    const context = this.getAdminContext(admin);

    if (context.isSuperAdmin) {
      return context;
    }

    if (!context.provinceId) {
      throw new ForbiddenException(
        "Akun administrator belum memiliki provinsi dan tidak memiliki akses Super Admin.",
      );
    }

    if (requestedProvinceId !== context.provinceId) {
      throw new ForbiddenException(
        "Anda hanya dapat mengelola pendukung di provinsi akun Anda.",
      );
    }

    return context;
  }

  private assertCanManageEntity(
    entity: SystemSupporterEntity,
    admin?: AuthenticatedAdmin,
  ): AdminContext {
    const context = this.getAdminContext(admin);

    if (context.isSuperAdmin) {
      return context;
    }

    if (!context.provinceId) {
      throw new ForbiddenException(
        "Akun administrator belum memiliki provinsi dan tidak memiliki akses Super Admin.",
      );
    }

    if (entity.provinsi_id !== context.provinceId) {
      throw new ForbiddenException(
        "Anda tidak memiliki akses untuk mengelola pendukung di luar provinsi akun Anda.",
      );
    }

    return context;
  }

  // ============================================================
  // FIND ALL
  // ============================================================

  async findAll(admin?: AuthenticatedAdmin) {
    const context = this.getAdminContext(admin);

    let supporters: SystemSupporterEntity[];

    if (context.isSuperAdmin) {
      supporters = await this.repo.find({
        order: {
          sort_order: "ASC",
          name: "ASC",
        },
      });
    } else {
      if (!context.provinceId) {
        throw new ForbiddenException(
          "Akun administrator belum memiliki provinsi.",
        );
      }

      supporters = await this.repo.find({
        where: {
          provinsi_id: context.provinceId,
        },
        order: {
          sort_order: "ASC",
          name: "ASC",
        },
      });
    }

    const provinces = await this.provinsiRepo.find();

    const provinceNameById = new Map(
      provinces.map((province) => [
        province.id,
        province.name,
      ]),
    );

    return supporters.map((supporter) => ({
      ...supporter,
      provinsi_name: supporter.provinsi_id
        ? provinceNameById.get(supporter.provinsi_id) ?? null
        : null,
    }));
  }

  // ============================================================
  // FIND ONE
  // ============================================================

  async findOne(
    id: string,
    admin?: AuthenticatedAdmin,
  ) {
    const context = this.getAdminContext(admin);

    const entity = await this.repo.findOne({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException(
        "Organisasi pendukung tidak ditemukan.",
      );
    }

    if (!context.isSuperAdmin) {
      if (!context.provinceId) {
        throw new ForbiddenException(
          "Akun administrator belum memiliki provinsi.",
        );
      }

      if (entity.provinsi_id !== context.provinceId) {
        throw new NotFoundException(
          "Organisasi pendukung tidak ditemukan.",
        );
      }
    }

    return entity;
  }

  // ============================================================
  // PUBLIC / LOOKUP BY PROVINCE
  // ============================================================

  async findByProvinsi(provinsi_id: string) {
    if (
      typeof provinsi_id !== "string" ||
      !provinsi_id.trim()
    ) {
      throw new BadRequestException(
        "Provinsi wajib dipilih.",
      );
    }

    const provinceId = provinsi_id.trim();

    return this.repo.find({
      where: [
        {
          is_active: true,
          provinsi_id: IsNull(),
        },
        {
          is_active: true,
          provinsi_id: provinceId,
        },
      ],
      order: {
        sort_order: "ASC",
        name: "ASC",
      },
    });
  }


  // ============================================================
  // PUBLIC FOOTER
  // Nasional saja jika tidak ada provinsi.
  // Nasional + provinsi jika provinsi tersedia.
  // ============================================================

  async findPublic(provinsi_id?: string) {
    const provinceId = provinsi_id?.trim();

    if (provinsi_id !== undefined && !provinceId) {
      throw new BadRequestException(
        "ID provinsi tidak valid.",
      );
    }

    const where = provinceId
      ? [
          {
            is_active: true,
            provinsi_id: IsNull(),
          },
          {
            is_active: true,
            provinsi_id: provinceId,
          },
        ]
      : {
          is_active: true,
          provinsi_id: IsNull(),
        };

    return this.repo.find({
      where,
      order: {
        sort_order: "ASC",
        name: "ASC",
      },
    });
  }


  // ============================================================
  // CREATE
  // ============================================================

  async create(
    dto: CreateSystemSupporterDto,
    admin?: AuthenticatedAdmin,
  ) {
    const provinceId = this.normalizeProvinceId(
      dto.provinsi_id,
    );

    this.assertProvinceAllowed(provinceId, admin);

    const entity = this.repo.create({
      ...dto,
      provinsi_id: provinceId,
      sort_order: dto.sort_order ?? 0,
      is_active: dto.is_active ?? true,
    });

    return this.repo.save(entity);
  }

  // ============================================================
  // UPDATE
  // ============================================================

  async update(
    id: string,
    dto: UpdateSystemSupporterDto,
    admin?: AuthenticatedAdmin,
  ) {
    const entity = await this.findOne(id, admin);

    const context = this.assertCanManageEntity(
      entity,
      admin,
    );

    if (dto.provinsi_id !== undefined) {
      const requestedProvinceId =
        this.normalizeProvinceId(dto.provinsi_id);

      if (!context.isSuperAdmin) {
        if (requestedProvinceId !== context.provinceId) {
          throw new ForbiddenException(
            "Anda tidak dapat memindahkan pendukung ke provinsi lain atau menjadikannya pendukung nasional.",
          );
        }
      }

      entity.provinsi_id = requestedProvinceId;
    }

    const {
      provinsi_id: _ignoredProvinceId,
      ...otherFields
    } = dto;

    Object.assign(entity, otherFields);

    return this.repo.save(entity);
  }

  // ============================================================
  // TOGGLE
  // ============================================================

  async toggle(
    id: string,
    is_active: boolean,
    admin?: AuthenticatedAdmin,
  ) {
    if (typeof is_active !== "boolean") {
      throw new BadRequestException(
        "Status aktif harus berupa boolean.",
      );
    }

    const entity = await this.findOne(id, admin);

    this.assertCanManageEntity(entity, admin);

    entity.is_active = is_active;

    return this.repo.save(entity);
  }

  // ============================================================
  // DELETE
  // ============================================================

  async delete(
    id: string,
    admin?: AuthenticatedAdmin,
  ) {
    const entity = await this.findOne(id, admin);

    this.assertCanManageEntity(entity, admin);

    await this.repo.remove(entity);

    return {
      message: "Organisasi pendukung berhasil dihapus.",
    };
  }
}
