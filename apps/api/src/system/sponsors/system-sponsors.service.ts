//=====================================================================
// apps/api/src/system/sponsors/system-sponsors.service.ts
//=====================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import {
  Repository,
  IsNull,
} from "typeorm";
import { Provinsi } from "../../wilayah/entities/provinsi.entity";
import { SystemSponsorEntity } from "./entities/system-sponsor.entity";
import { CreateSystemSponsorDto } from "./dto/create-system-sponsor.dto";
import { UpdateSystemSponsorDto } from "./dto/update-system-sponsor.dto";

// ============================================================
// AUTHENTICATED ADMIN
// Mengikuti pola system-supporters.service.ts
// ============================================================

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
export class SystemSponsorsService {
  constructor(
    @InjectRepository(SystemSponsorEntity)
    private readonly repo: Repository<SystemSponsorEntity>,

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
        item?.name?.trim().toLowerCase() ===
          "super_admin" &&
        item?.scope?.trim().toLowerCase() ===
          "system" &&
        item?.level?.trim().toLowerCase() ===
          "super_admin"
      );
    });

    const provinceValue =
      admin.province_id ?? admin.provinsi_id ?? null;

    const provinceId =
      typeof provinceValue === "string" &&
      provinceValue.trim()
        ? provinceValue.trim()
        : null;

    return {
      isSuperAdmin,
      provinceId,
      canChooseProvince: isSuperAdmin,
    };
  }

  // ============================================================
  // NORMALIZE PROVINCE ID
  // Super Admin boleh mengelola sponsor nasional (null).
  // ============================================================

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

  // ============================================================
  // ASSERT PROVINCE ALLOWED
  // Digunakan saat membuat sponsor.
  // ============================================================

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
        "Anda hanya dapat mengelola sponsor di provinsi akun Anda.",
      );
    }

    return context;
  }

  // ============================================================
  // ASSERT CAN MANAGE ENTITY
  // ============================================================

  private assertCanManageEntity(
    entity: SystemSponsorEntity,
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
        "Anda tidak memiliki akses untuk mengelola sponsor di luar provinsi akun Anda.",
      );
    }

    return context;
  }

  // ============================================================
  // FIND ALL
  // ============================================================

  async findAll(admin?: AuthenticatedAdmin) {
    const context = this.getAdminContext(admin);

    let sponsors: SystemSponsorEntity[];

    if (context.isSuperAdmin) {
      sponsors = await this.repo.find({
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

      sponsors = await this.repo.find({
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

    return sponsors.map((sponsor) => ({
      ...sponsor,
      provinsi_name: sponsor.provinsi_id
        ? provinceNameById.get(sponsor.provinsi_id) ?? null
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
        "Sponsor tidak ditemukan.",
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
          "Sponsor tidak ditemukan.",
        );
      }
    }

    return entity;
  }

  // ============================================================
  // PUBLIC / LOOKUP BY PROVINCE
  // Sponsor aktif nasional + sponsor aktif provinsi terkait.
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
  // Nasional saja jika provinsi tidak diberikan.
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
    dto: CreateSystemSponsorDto,
    admin?: AuthenticatedAdmin,
  ) {
    const provinceId = this.normalizeProvinceId(
      dto.provinsi_id,
    );

    const context = this.assertProvinceAllowed(
      provinceId,
      admin,
    );

    if (!context.isSuperAdmin && provinceId === null) {
      throw new ForbiddenException(
        "Admin provinsi tidak dapat membuat sponsor nasional.",
      );
    }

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
    dto: UpdateSystemSponsorDto,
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
        if (
          requestedProvinceId !== context.provinceId
        ) {
          throw new ForbiddenException(
            "Anda tidak dapat memindahkan sponsor ke provinsi lain atau menjadikannya sponsor nasional.",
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
  // TOGGLE ACTIVE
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
      message: "Sponsor berhasil dihapus.",
    };
  }
}
