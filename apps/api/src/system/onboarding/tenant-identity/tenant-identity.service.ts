//======================================================================
// apps\api\src\tenant\tenant-identity\tenant-identity.service.ts
//======================================================================

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TenantEntity } from './entities/tenant-entity';
import { UpdateTenantIdentityDto } from './dto/update-tenant-identity.dto';

import { Provinsi } from '../../../wilayah/entities/provinsi.entity';
import { Kabupaten } from '../../../wilayah/entities/kabupaten.entity';
import { Kecamatan } from '../../../wilayah/entities/kecamatan.entity';
import { Desa } from '../../../wilayah/entities/desa.entity';

@Injectable()
export class TenantIdentityService {
  private readonly logger = new Logger(TenantIdentityService.name);

  constructor(
    @InjectRepository(TenantEntity)
    private readonly repo: Repository<TenantEntity>,

    @InjectRepository(Provinsi)
    private readonly provRepo: Repository<Provinsi>,

    @InjectRepository(Kabupaten)
    private readonly kabRepo: Repository<Kabupaten>,

    @InjectRepository(Kecamatan)
    private readonly kecRepo: Repository<Kecamatan>,

    @InjectRepository(Desa)
    private readonly desaRepo: Repository<Desa>,
  ) {}

  // ======================================================
  // 🔹 AMBIL ENTITY MENTAH
  // ======================================================
  async getByIdForUser(tenantId: string, userId: string) {
    await this.assertUserTenantAccess(tenantId, userId);
    return this.getById(tenantId);
  }

  async updateForUser(tenantId: string, userId: string, dto: UpdateTenantIdentityDto) {
    await this.assertUserTenantAccess(tenantId, userId);
    return this.update(tenantId, dto);
  }

  private async assertUserTenantAccess(tenantId: string, userId: string) {
    const rows = await this.repo.query(
      `SELECT 1 FROM core.user_roles WHERE user_id = $1::uuid AND tenant_id = $2::uuid LIMIT 1`,
      [userId, tenantId],
    );
    if (!rows.length) {
      throw new ForbiddenException('Akun ini tidak terhubung ke tenant tersebut');
    }
  }
  private async getEntityById(tenantId: string): Promise<TenantEntity> {
    const tenant = await this.repo.findOne({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant tidak ditemukan');
    return tenant;
  }

  // ======================================================
  // 🔹 GET IDENTITAS TENANT + NAMA WILAYAH
  // ======================================================
  async getById(tenantId: string) {
    const tenant = await this.repo.findOne({
      where: { id: tenantId },
      relations: ['sector'],
    });

    if (!tenant) throw new NotFoundException('Tenant tidak ditemukan');

    const prov = tenant.provinsi_id
      ? await this.provRepo.findOne({ where: { id: tenant.provinsi_id } })
      : null;

    const kab = tenant.kabupaten_id
      ? await this.kabRepo.findOne({ where: { id: tenant.kabupaten_id } })
      : null;

    const kec = tenant.kecamatan_id
      ? await this.kecRepo.findOne({ where: { id: tenant.kecamatan_id } })
      : null;

    const desa = tenant.desa_id
      ? await this.desaRepo.findOne({ where: { id: tenant.desa_id } })
      : null;

    return {
      id: tenant.id,
      name: tenant.nama,
      slug: tenant.slug,
      description: tenant.description,

      tagline: tenant.tagline,
      jam_buka: tenant.jam_buka,
      jam_tutup: tenant.jam_tutup,

      logo_url: tenant.logo_url,
      telepon: tenant.telepon,
      email: tenant.email,
      facebook: tenant.facebook,
      instagram: tenant.instagram,
      tiktok: tenant.tiktok,

      alamat_detail: tenant.alamat_detail || tenant.alamat,
      shipping_postal_code: tenant.shipping_postal_code,
      shipping_latitude: tenant.shipping_latitude === null ? null : Number(tenant.shipping_latitude),
      shipping_longitude: tenant.shipping_longitude === null ? null : Number(tenant.shipping_longitude),

      provinsi_id: tenant.provinsi_id,
      provinsi_name: prov?.name || null,

      kabupaten_id: tenant.kabupaten_id,
      kabupaten_name: kab?.name || null,

      kecamatan_id: tenant.kecamatan_id,
      kecamatan_name: kec?.name || null,

      desa_id: tenant.desa_id,
      desa_name: desa?.name || null,

      sector_uuid: tenant.bidang_usaha_id,
      sector_name: tenant.sector?.nama || null,

      is_identity_final: tenant.is_identity_final,
    };
  }

  // ======================================================
  // 🔹 UPDATE IDENTITAS TENANT
  // ======================================================
  async update(tenantId: string, dto: UpdateTenantIdentityDto) {
    const tenant = await this.getEntityById(tenantId);

    if (!dto || Object.keys(dto).length === 0) {
      throw new BadRequestException('Tidak ada data yang diperbarui');
    }

    if (dto.name !== undefined) tenant.nama = dto.name;
    if (dto.tagline !== undefined) tenant.tagline = dto.tagline;
    if (dto.description !== undefined) tenant.description = dto.description;
    if (dto.logo_url !== undefined) tenant.logo_url = dto.logo_url;

    if (dto.jam_buka !== undefined) tenant.jam_buka = dto.jam_buka;
    if (dto.jam_tutup !== undefined) tenant.jam_tutup = dto.jam_tutup;

    if (dto.telepon !== undefined) tenant.telepon = dto.telepon;
    if (dto.email !== undefined) tenant.email = dto.email;

    if (dto.facebook !== undefined) tenant.facebook = dto.facebook;
    if (dto.instagram !== undefined) tenant.instagram = dto.instagram;
    if (dto.tiktok !== undefined) tenant.tiktok = dto.tiktok;

    if (dto.alamat_detail !== undefined) tenant.alamat_detail = dto.alamat_detail;
    if (dto.shipping_postal_code !== undefined) tenant.shipping_postal_code = dto.shipping_postal_code;
    if (dto.shipping_latitude !== undefined) tenant.shipping_latitude = dto.shipping_latitude === null ? null : String(dto.shipping_latitude);
    if (dto.shipping_longitude !== undefined) tenant.shipping_longitude = dto.shipping_longitude === null ? null : String(dto.shipping_longitude);
    if (dto.provinsi_id !== undefined) tenant.provinsi_id = dto.provinsi_id;
    if (dto.kabupaten_id !== undefined) tenant.kabupaten_id = dto.kabupaten_id;
    if (dto.kecamatan_id !== undefined) tenant.kecamatan_id = dto.kecamatan_id;
    if (dto.desa_id !== undefined) tenant.desa_id = dto.desa_id;
    if (dto.bidang_usaha_id !== undefined) tenant.bidang_usaha_id = dto.bidang_usaha_id;
    else if (dto.sector_uuid !== undefined) tenant.bidang_usaha_id = dto.sector_uuid;

    try {
      return await this.repo.save(tenant);
    } catch (error) {
      this.logger.error('Update tenant identity failed', error);
      throw new InternalServerErrorException('Gagal memperbarui identitas tenant');
    }
  }
}






