//=========================================================
// apps\api\src\system\create-tenants\tenants.service.ts
//=========================================================

import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
  Logger,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TenantEntity } from "./entities/tenants.entity";
import { CreateTenantDto } from "./dto/create-tenant.dto";

@Injectable()
export class TenantsService {
  private readonly logger = new Logger(TenantsService.name);

  constructor(
    @InjectRepository(TenantEntity)
    private readonly repo: Repository<TenantEntity>,
  ) {}

  // ==================================================
  // CREATE TENANT
  // ==================================================

  async create(
    dto: CreateTenantDto,
    userId: string,
  ): Promise<{
    success: boolean;
    tenant: TenantEntity;
  }> {
    const name = dto.name?.trim();
    const slug = dto.slug?.trim().toLowerCase();
    const description = dto.description?.trim();
    const address = dto.address?.trim();
    const provinsiId = dto.provinsi_id?.trim();
    const kabupatenId = dto.kabupaten_id?.trim();

    if (!name) {
      throw new BadRequestException(
        "Nama toko wajib diisi",
      );
    }

    if (name.length < 3) {
      throw new BadRequestException(
        "Nama toko minimal 3 karakter",
      );
    }

    if (!slug) {
      throw new BadRequestException(
        "Identitas toko wajib diisi",
      );
    }

    if (slug.length < 3) {
      throw new BadRequestException(
        "Identitas toko minimal 3 karakter",
      );
    }

    if (!address) {
      throw new BadRequestException(
        "Alamat toko wajib diisi",
      );
    }

    if (address.length < 3) {
      throw new BadRequestException(
        "Alamat toko minimal 3 karakter",
      );
    }

    if (!provinsiId) {
      throw new BadRequestException(
        "Provinsi wajib dipilih",
      );
    }

    if (!kabupatenId) {
      throw new BadRequestException(
        "Kabupaten / Kota wajib dipilih",
      );
    }

    if (!userId) {
      throw new BadRequestException(
        "User tidak valid",
      );
    }

    return await this.repo.manager.transaction(
      async (trx) => {
        // ==================================================
        // CHECK SLUG
        // ==================================================

        const existingTenant = await trx.findOne(
          TenantEntity,
          {
            where: {
              slug,
            },
          },
        );

        if (existingTenant) {
          throw new BadRequestException(
            "Identitas toko sudah digunakan",
          );
        }

        // ==================================================
        // CREATE TENANT
        // ==================================================

        const tenant = trx.create(
          TenantEntity,
          {
            name,
            slug,
            description: description || "",
            address,
            provinsi_id: provinsiId,
            kabupaten_id: kabupatenId,
            is_identity_final: false,
            is_active: true,
          },
        );

        const savedTenant =
          await trx.save(tenant);

        // ==================================================
        // ASSIGN SELLER ROLE
        // ==================================================

        await trx.query(
          `
          INSERT INTO core.user_roles
            (user_id, role_id, tenant_id)

          SELECT
            $1,
            r.id,
            $2

          FROM core.roles r

          WHERE r.name = 'SELLER'

            AND NOT EXISTS (
              SELECT 1
              FROM core.user_roles ur

              WHERE ur.user_id = $1
                AND ur.role_id = r.id
                AND ur.tenant_id = $2
            )
          `,
          [
            userId,
            savedTenant.id,
          ],
        );

        return {
          success: true,
          tenant: savedTenant,
        };
      },
    );
  }

  // ==================================================
  // GET TENANT SETTINGS (SELLER)
  // ==================================================

  async findSettingsByTenantId(
    tenantKey: string,
  ) {
    const result =
      await this.repo.query(
        `
        SELECT
          t.id,
          t.nama AS name,
          t.slug,
          t.description,
          t.alamat AS address,
          t.telepon,
          t.logo_url,
          t.banner,

          t.provinsi_id,
          p.name AS provinsi_name,

          t.kabupaten_id,
          k.name AS kabupaten_name,

          t.kecamatan_id,
          kc.name AS kecamatan_name,

          t.desa_id,
          d.name AS desa_name,

          t.bank_name,
          t.bank_account,
          t.bank_holder,

          t.instagram,
          t.facebook,
          t.tiktok,

          t.email,
          t.tagline,

          t.jam_buka,
          t.jam_tutup,

          t.bidang_usaha_id,

          t.is_active,
          t.is_identity_final,
          t.identity_locked_at,

          t.created_at,
          t.updated_at

        FROM core.tenants t

        LEFT JOIN wilayah.provinsi p
          ON p.id = t.provinsi_id

        LEFT JOIN wilayah.kabupaten k
          ON k.id = t.kabupaten_id

        LEFT JOIN wilayah.kecamatan kc
          ON kc.id = t.kecamatan_id

        LEFT JOIN wilayah.desa d
          ON d.id = t.desa_id

        WHERE
          t.slug = $1
          OR t.id::text = $1

        LIMIT 1
        `,
        [tenantKey],
      );

    if (!result.length) {
      throw new BadRequestException(
        "Tenant tidak ditemukan",
      );
    }

    return result[0];
  }

  // ==================================================
  // UPDATE TENANT SETTINGS (SELLER)
  // ==================================================

  async updateSettings(
    tenantId: string,
    dto: {
      name?: string;
      telepon?: string;
      address?: string;
      alamat_detail?: string;
      provinsi_id?: string;
      kabupaten_id?: string;
      kecamatan_id?: string;
      desa_id?: string;
      bank_name?: string;
      bank_account?: string;
      bank_holder?: string;
      instagram?: string;
      facebook?: string;
      tiktok?: string;
      description?: string;
      email?: string;
      tagline?: string;
      jam_buka?: string;
      jam_tutup?: string;
    },
  ) {
    const tenant =
      await this.repo.findOne({
        where: {
          id: tenantId,
        },
      });

    if (!tenant) {
      throw new NotFoundException(
        "Tenant tidak ditemukan",
      );
    }

    // ==================================================
    // IDENTITY LOCK
    // ==================================================

    if (tenant.is_identity_final) {
      const lockedFields = [
        "name",
        "address",
        "alamat_detail",
        "provinsi_id",
        "kabupaten_id",
        "kecamatan_id",
        "desa_id",
      ];

      for (const field of lockedFields) {
        if (
          dto[field] !== undefined
        ) {
          throw new ForbiddenException(
            "Identitas utama toko telah dikunci dan hanya dapat diubah oleh Super Admin.",
          );
        }
      }
    }

    try {
      const updateData: Partial<TenantEntity> =
        {
          name: dto.name,
          address:
            dto.address,
          provinsi_id:
            dto.provinsi_id,
          kabupaten_id:
            dto.kabupaten_id,
          kecamatan_id:
            dto.kecamatan_id,
          desa_id:
            dto.desa_id,

          telepon:
            dto.telepon,

          bank_name:
            dto.bank_name,
          bank_account:
            dto.bank_account,
          bank_holder:
            dto.bank_holder,

          instagram:
            dto.instagram,
          facebook:
            dto.facebook,
          tiktok:
            dto.tiktok,

          description:
            dto.description,

          email:
            dto.email,

          tagline:
            dto.tagline,

          jam_buka:
            dto.jam_buka,

          jam_tutup:
            dto.jam_tutup,

          updated_at:
            new Date(),
        };

      // ==================================================
      // LEGACY / DETAIL ADDRESS
      // ==================================================

      if (
        dto.alamat_detail !==
        undefined
      ) {
        await this.repo.manager.query(
          `
          UPDATE core.tenants
          SET alamat_detail = $1
          WHERE id = $2
          `,
          [
            dto.alamat_detail,
            tenantId,
          ],
        );
      }

      await this.repo.update(
        tenantId,
        updateData,
      );

      return {
        success: true,
        message:
          "Data tenant berhasil disimpan",
      };
    } catch (error: any) {
      this.logger.error(
        "Update tenant settings failed",
        error?.stack || error,
      );

      throw new InternalServerErrorException(
        "Gagal memperbarui data tenant",
      );
    }
  }

  // ==================================================
  // ADMIN: LOCK / UNLOCK IDENTITAS TENANT
  // ==================================================

  async setIdentityLock(
    tenantId: string,
    isFinal: boolean,
  ) {
    const tenant =
      await this.repo.findOne({
        where: {
          id: tenantId,
        },
      });

    if (!tenant) {
      throw new NotFoundException(
        "Tenant tidak ditemukan",
      );
    }

    await this.repo.update(
      tenantId,
      {
        is_identity_final:
          isFinal,

        identity_locked_at:
          isFinal
            ? new Date()
            : undefined,
      },
    );

    return {
      success: true,
      is_identity_final:
        isFinal,
    };
  }
}