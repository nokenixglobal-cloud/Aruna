//=========================================================================
// D:\aruna\apps\api\src\modules\tenant-settings\tenant-settings.service.ts
//=========================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TenantSettingsEntity } from './entity/tenant-settings.entity';
import { UpdateTenantSettingsDto } from './dto/update-tenant-settings.dto';

@Injectable()
export class TenantSettingsService {
  private readonly logger = new Logger(
    TenantSettingsService.name,
  );

  constructor(
    @InjectRepository(TenantSettingsEntity)
    private readonly repo: Repository<TenantSettingsEntity>,
  ) {}

  // ======================================================
  // GET (AUTO CREATE IF NOT EXISTS)
  // ======================================================
  async getByTenantId(tenantId: string) {
    let settings = await this.repo.findOne({
      where: { tenant_id: tenantId },
    });

    if (!settings) {
      try {
        settings = this.repo.create({
          tenant_id: tenantId,
          name: 'Nama toko',
          description: 'Deskripsi toko belum diatur',
          is_active: true,
          sector_uuid: null,
        });

        settings = await this.repo.save(settings);
      } catch (error) {
        this.logger.error(
          'Auto create tenant settings failed',
          error,
        );
        throw new InternalServerErrorException(
          'Gagal membuat tenant settings',
        );
      }
    }

    return settings;
  }

  // ======================================================
  // UPDATE (SELLER SAFE UPDATE)
  // ======================================================
  async update(
    tenantId: string,
    dto: UpdateTenantSettingsDto,
  ) {
    const settings = await this.getByTenantId(tenantId);

    if (!dto || Object.keys(dto).length === 0) {
      throw new BadRequestException(
        'Tidak ada data yang diperbarui',
      );
    }

    // ==================================================
    // FIELD YANG BOLEH DIUBAH SELLER
    // ==================================================
    if (dto.name !== undefined) {
      settings.name = dto.name;
    }

    if (dto.description !== undefined) {
      settings.description = dto.description;
    }

    if (dto.logo_url !== undefined) {
      settings.logo_url = dto.logo_url;
    }

    if (dto.banner_url !== undefined) {
      settings.banner_url = dto.banner_url;
    }

    if (dto.sector_uuid !== undefined) {
      settings.sector_uuid = dto.sector_uuid;
    }

    // ❌ is_active TIDAK BOLEH DIUBAH OLEH SELLER

    try {
      return await this.repo.save(settings);
    } catch (error) {
      this.logger.error(
        'Update tenant settings failed',
        error,
      );
      throw new InternalServerErrorException(
        'Gagal memperbarui tenant settings',
      );
    }
  }

  // ======================================================
  // RESET TO DEFAULT
  // ======================================================
  async resetToDefault(tenantId: string) {
    const settings = await this.getByTenantId(tenantId);

    settings.name = 'Nama toko';
    settings.description = 'Deskripsi toko belum diatur';
    settings.logo_url = null;
    settings.banner_url = null;
    settings.sector_uuid = null;
    settings.is_active = true;

    try {
      return await this.repo.save(settings);
    } catch (error) {
      this.logger.error(
        'Reset tenant settings failed',
        error,
      );
      throw new InternalServerErrorException(
        'Gagal reset tenant settings',
      );
    }
  }

  // ======================================================
  // DELETE (HARD DELETE)
  // ======================================================
  async remove(tenantId: string) {
    const settings = await this.repo.findOne({
      where: { tenant_id: tenantId },
    });

    if (!settings) {
      throw new NotFoundException(
        'Tenant settings tidak ditemukan',
      );
    }

    try {
      await this.repo.remove(settings);
      return { deleted: true };
    } catch (error) {
      this.logger.error(
        'Delete tenant settings failed',
        error,
      );
      throw new InternalServerErrorException(
        'Gagal menghapus tenant settings',
      );
    }
  }
}
