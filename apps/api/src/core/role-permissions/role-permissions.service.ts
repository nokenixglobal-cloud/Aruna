//===============================================================
// apps\api\src\core\role-permissions\role-permissions.service.ts
//===============================================================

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
  RolePermissionEntity,
} from "./entities/role-permission.entity";

import {
  CreateRolePermissionDto,
} from "./dto/create-role-permission.dto";

import {
  RoleEntity,
} from "../roles/entities/role.entity";

import {
  PermissionEntity,
} from "../permissions/entities/permission.entity";

@Injectable()
export class RolePermissionsService {
  constructor(
    @InjectRepository(
      RolePermissionEntity,
    )
    private readonly repo:
      Repository<RolePermissionEntity>,

    @InjectRepository(
      RoleEntity,
    )
    private readonly roleRepo:
      Repository<RoleEntity>,

    @InjectRepository(
      PermissionEntity,
    )
    private readonly permissionRepo:
      Repository<PermissionEntity>,
  ) {}

  /* =========================================================
     GET ALL BY ROLE
  ========================================================= */

  async findAllByRole(
    role_id: string,
  ) {
    if (!role_id) {
      throw new BadRequestException(
        "role_id wajib diisi",
      );
    }

    return this.repo.find({
      where: {
        role_id,
      },

      relations: [
        "permission",
      ],

      order: {
        permission: {
          feature_key: "ASC",
          action: "ASC",
        },
      },
    });
  }

  /* =========================================================
     GET ROLE PERMISSION SUMMARY
  ========================================================= */

  async getSummary() {
    /*
     * =======================================================
     * LOAD ROLES
     * =======================================================
     */

    const roles =
      await this.roleRepo.find({
        relations: [
          "scope",
        ],

        order: {
          name: "ASC",
        },
      });

    /*
     * =======================================================
     * LOAD ALL PERMISSIONS
     * =======================================================
     */

    const permissions =
      await this.permissionRepo.find({
        order: {
          feature_key: "ASC",
          action: "ASC",
        },
      });

    /*
     * =======================================================
     * LOAD ALL ROLE-PERMISSION MAPPINGS
     * =======================================================
     */

    const mappings =
      await this.repo.find();

    /*
     * =======================================================
     * TOTAL PERMISSION
     * =======================================================
     */

    const totalPermissions =
      permissions.length;

    /*
     * =======================================================
     * FEATURE SET
     * =======================================================
     */

    const featureSet =
      new Set<string>();

    permissions.forEach(
      (permission) => {
        featureSet.add(
          permission.feature_key,
        );
      },
    );

    const totalFeatures =
      featureSet.size;

    /*
     * =======================================================
     * MAPPING PER ROLE
     *
     * role_id -> permission_id[]
     * =======================================================
     */

    const rolePermissionMap =
      new Map<
        string,
        number[]
      >();

    mappings.forEach(
      (mapping) => {
        if (
          !rolePermissionMap.has(
            mapping.role_id,
          )
        ) {
          rolePermissionMap.set(
            mapping.role_id,
            [],
          );
        }

        rolePermissionMap
          .get(
            mapping.role_id,
          )!
          .push(
            Number(
              mapping.permission_id,
            ),
          );
      },
    );

    /*
     * =======================================================
     * BUILD SUMMARY
     * =======================================================
     */

    return roles.map(
      (role) => {
        const assignedIds =
          rolePermissionMap.get(
            role.id,
          ) ?? [];

        const assignedSet =
          new Set(
            assignedIds,
          );

        /*
         * ---------------------------------------------------
         * ASSIGNED PERMISSION
         * ---------------------------------------------------
         */

        const assignedPermissions =
          assignedSet.size;

        /*
         * ---------------------------------------------------
         * UNASSIGNED PERMISSION
         * ---------------------------------------------------
         */

        const unassignedPermissions =
          Math.max(
            totalPermissions -
              assignedPermissions,
            0,
          );

        /*
         * ---------------------------------------------------
         * FEATURE YANG TERKONFIGURASI
         * ---------------------------------------------------
         */

        const assignedFeatures =
          new Set<string>();

        permissions.forEach(
          (permission) => {
            if (
              assignedSet.has(
                Number(
                  permission.id,
                ),
              )
            ) {
              assignedFeatures.add(
                permission.feature_key,
              );
            }
          },
        );

        const configuredFeatures =
          assignedFeatures.size;

        /*
         * ---------------------------------------------------
         * PERSENTASE KONFIGURASI
         * ---------------------------------------------------
         */

        const configurationPercentage =
          totalPermissions > 0
            ? Math.round(
                (
                  assignedPermissions /
                  totalPermissions
                ) *
                  100,
              )
            : 0;

        /*
         * ---------------------------------------------------
         * RETURN
         * ---------------------------------------------------
         */

        return {
          role_id:
            role.id,

          role_name:
            role.name,

          description:
            role.description ??
            null,

          scope_id:
            role.scope_id,

          scope:
            role.scope?.name ??
            null,

          scope_description:
            role.scope?.description ??
            null,

          is_active:
            role.is_active,

          total_permissions:
            totalPermissions,

          assigned_permissions:
            assignedPermissions,

          unassigned_permissions:
            unassignedPermissions,

          total_features:
            totalFeatures,

          configured_features:
            configuredFeatures,

          configuration_percentage:
            configurationPercentage,
        };
      },
    );
  }

  /* =========================================================
     ASSIGN PERMISSION
  ========================================================= */

  async create(
    dto: CreateRolePermissionDto,
  ) {
    if (
      !dto.role_id ||
      !dto.permission_id
    ) {
      throw new BadRequestException(
        "role_id dan permission_id wajib diisi",
      );
    }

    /*
     * Pastikan role memang ada.
     */

    const role =
      await this.roleRepo.findOne({
        where: {
          id: dto.role_id,
        },
      });

    if (!role) {
      throw new NotFoundException(
        "Role tidak ditemukan",
      );
    }

    /*
     * Pastikan permission memang ada.
     */

    const permission =
      await this.permissionRepo.findOne({
        where: {
          id: dto.permission_id,
        },
      });

    if (!permission) {
      throw new NotFoundException(
        "Permission tidak ditemukan",
      );
    }

    /*
     * Cek duplicate.
     */

    const exists =
      await this.repo.findOne({
        where: {
          role_id:
            dto.role_id,

          permission_id:
            dto.permission_id,
        },
      });

    if (exists) {
      throw new ConflictException(
        "Permission sudah di-assign ke role ini",
      );
    }

    if (permission.action === "manage") {
      throw new BadRequestException(
        "Izin Kelola penuh adalah izin lama dan tidak dapat diberikan lagi. Pilih tindakan standar yang tersedia.",
      );
    }

    if (!permission.is_active) {
      throw new BadRequestException(
        "Hak akses nonaktif tidak dapat diberikan ke role. Aktifkan terlebih dahulu di Master Hak Akses.",
      );
    }

    const mapping =
      this.repo.create({
        role_id:
          dto.role_id,

        permission_id:
          dto.permission_id,
      });

    const saved =
      await this.repo.save(
        mapping,
      );

    return {
      message:
        "Permission berhasil di-assign",

      data:
        saved,
    };
  }

  /* =========================================================
     REMOVE BY COMPOSITE
  ========================================================= */

  async removeByComposite(
    role_id: string,
    permission_id: number,
  ) {
    if (
      !role_id ||
      !permission_id
    ) {
      throw new BadRequestException(
        "role_id dan permission_id wajib diisi",
      );
    }

    const existing =
      await this.repo.findOne({
        where: {
          role_id,
          permission_id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        "Mapping role-permission tidak ditemukan",
      );
    }

    await this.repo.remove(
      existing,
    );

    return {
      message:
        "Permission berhasil di-revoke",
    };
  }

  /* =========================================================
     REMOVE BY ID
  ========================================================= */

  async remove(
    id: number,
  ) {
    const mapping =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!mapping) {
      throw new NotFoundException(
        "Mapping tidak ditemukan",
      );
    }

    await this.repo.remove(
      mapping,
    );

    return {
      message:
        "Mapping berhasil dihapus",
    };
  }
}
