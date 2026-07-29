//=========================================================
// D:\aruna\apps\api\src\modules\tenants\tenants.service.ts
//=========================================================

import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
  Logger,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { TenantEntity } from './entities/tenants.entity';
import { CreateTenantDto } from './dto/create-tenant.dto';

@Injectable()
export class TenantsService {
  private readonly logger = new Logger(TenantsService.name);

  constructor(
    @InjectRepository(TenantEntity)
    private readonly repo: Repository<TenantEntity>,
  ) {}

  // ==================================================
  // CREATE TENANT (FIXED & CORRECT)
  // ==================================================
  async create(
    dto: CreateTenantDto,
    userId: string, // ← dari controller / JWT
  ): Promise<{
    success: boolean;
    tenant: TenantEntity;
  }> {

    const name = dto.name?.trim();
    const description = dto.description?.trim();
    const bidangUsahaKode = dto.bidang_usaha_kode?.trim();

    if (!name) {
      throw new BadRequestException('Nama toko wajib diisi');
    }

    if (!bidangUsahaKode) {
      throw new BadRequestException('Bidang usaha wajib dipilih');
    }

    if (!userId) {
      throw new BadRequestException('User tidak valid');
    }

    return await this.repo.manager.transaction(async (trx) => {

      // LOOKUP SECTOR
      const result = await trx.query(
        `
        SELECT sector_uuid
        FROM operations.bidang_usaha
        WHERE kode = $1
        `,
        [bidangUsahaKode],
      );

      if (!result.length) {
        throw new BadRequestException('Bidang usaha tidak valid');
      }

      const tenant = trx.create(TenantEntity, {
        name,
        slug: name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
        description,
        sector_uuid: result[0].sector_uuid,
        is_identity_final: false,
      });

      const savedTenant = await trx.save(tenant);

      // ✅ INI YANG HILANG SEBELUMNYA
      // ✅ BENAR: assign SELLER saat buka toko marketplace
      await trx.query(
        `
        INSERT INTO core.user_roles (user_id, role_id, tenant_id)
        SELECT $1, r.id, $2
        FROM core.roles r
        WHERE r.name = 'SELLER'
          AND NOT EXISTS (
            SELECT 1 FROM core.user_roles
            WHERE user_id = $1
              AND role_id = r.id
              AND tenant_id = $2
          )
        `,
        [userId, savedTenant.id],
      );

      return {
        success: true,
        tenant: savedTenant,
      };
    });
  }

  // ==================================================
  // GET TENANT SETTINGS (SELLER)
  // ==================================================
  async findSettingsByTenantId(tenantKey: string) {
    const result = await this.repo.query(
      `
      SELECT
        t.id,
        t.nama AS name,
        t.slug,
        t.description,
        t.telepon,
        t.logo_url,
        t.alamat_detail,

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
        t.sector_uuid,
        t.is_identity_final,
        bu.nama AS sector_name

      FROM core.tenants t
      LEFT JOIN operations.bidang_usaha bu
        ON bu.sector_uuid = t.sector_uuid

      LEFT JOIN wilayah.provinsi p
        ON p.id = t.provinsi_id

      LEFT JOIN wilayah.kabupaten k
        ON k.id = t.kabupaten_id

      LEFT JOIN wilayah.kecamatan kc
        ON kc.id = t.kecamatan_id

      LEFT JOIN wilayah.desa d
        ON d.id = t.desa_id

      WHERE t.slug = $1
        OR t.id::text = $1
      LIMIT 1
      `,
      [tenantKey],
    );

    if (!result.length) {
      throw new BadRequestException('Tenant tidak ditemukan');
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
    },
  ) {

    const tenant = await this.repo.findOne({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant tidak ditemukan');
    }

    // ==================================================
    // 🔒 ENFORCEMENT: IDENTITAS SUDAH DIKUNCI
    // ==================================================
    if (tenant.is_identity_final) {
      const lockedFields = [
        'name',
        'sector_uuid',
        'alamat_detail',
        'provinsi_id',
        'kabupaten_id',
        'kecamatan_id',
        'desa_id',
      ];

      for (const field of lockedFields) {
        if (dto[field] !== undefined) {
          throw new ForbiddenException(
            'Identitas utama toko telah dikunci dan hanya dapat diubah oleh Super Admin.',
          );
        }
      }
    }

    try {
      await this.repo.update(tenantId, {
        name: dto.name,
        telepon: dto.telepon,
        alamat_detail: dto.alamat_detail,
        provinsi_id: dto.provinsi_id,
        kabupaten_id: dto.kabupaten_id,
        kecamatan_id: dto.kecamatan_id,
        desa_id: dto.desa_id,
        bank_name: dto.bank_name,
        bank_account: dto.bank_account,
        bank_holder: dto.bank_holder,
        instagram: dto.instagram,
        facebook: dto.facebook,
        tiktok: dto.tiktok,
        description: dto.description,
        updated_at: new Date(),
      });

      return {
        success: true,
        message: 'Data tenant berhasil disimpan',
      };
    } catch (error: any) {
      this.logger.error(
        'Update tenant settings failed',
        error?.stack || error,
      );

      throw new InternalServerErrorException(
        'Gagal memperbarui data tenant',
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
    const tenant = await this.repo.findOne({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant tidak ditemukan');
    }

    await this.repo.update(tenantId, {
      is_identity_final: isFinal,
      identity_locked_at: isFinal ? new Date() : undefined,
    });

    return {
      success: true,
      is_identity_final: isFinal,
    };
  }
}
