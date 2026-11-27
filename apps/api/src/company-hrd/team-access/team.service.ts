//==============================================
// apps\api\src\company-hrd\team\team.service.ts
//==============================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';

import { TeamRepository } from './repositories/team.repository';

function isValidPermissionConfig(value: any): boolean {
  if (Array.isArray(value)) return true; // Legacy payload support.
  if (!value || typeof value !== 'object') return false;
  if (value.company !== undefined && !Array.isArray(value.company)) return false;
  if (value.units !== undefined && !Array.isArray(value.units)) return false;
  return (value.units ?? []).every((unit: any) =>
    typeof unit?.unit_id === 'string' && Array.isArray(unit?.permission_keys),
  );
}

@Injectable()
export class TeamService {
  constructor(
    private readonly repo: TeamRepository,
  ) {}

  /* ============================================================
     LIST TEAM ACCESS
  ============================================================ */

  async listAccess(
    companyId: string,
  ) {
    if (!companyId) {
      throw new ForbiddenException(
        'Company tidak ditemukan',
      );
    }

    try {
      const groups =
        await this.repo.listAccess(
          companyId,
        );

      const total =
        groups.reduce(
          (
            sum: number,
            group: any,
          ) =>
            sum +
            (group.members?.length ?? 0),
          0,
        );

      return {
        groups,
        total,
      };
    } catch (err: any) {
      console.error(
        '[TEAM ACCESS] LIST ERROR:',
        err,
      );

      throw new InternalServerErrorException(
        'Gagal mengambil data Team Access',
      );
    }
  }

  async getAccessRequest(companyId: string, requestId: string) {
    if (!companyId || !requestId) {
      throw new BadRequestException('Company atau permintaan akses tidak valid');
    }
    try {
      return await this.repo.getAccessRequest(companyId, requestId);
    } catch (err: any) {
      if (err?.message === 'Permintaan Akses Tim tidak ditemukan') {
        throw new NotFoundException(err.message);
      }
      throw new InternalServerErrorException('Gagal mengambil detail permintaan Akses Tim');
    }
  }

  /* ============================================================
     GET COMPANY MENUS
  ============================================================ */

  async getCompanyMenus(
    companyId: string,
  ) {
    if (!companyId) {
      throw new ForbiddenException(
        'Company tidak ditemukan',
      );
    }

    try {
      return await this.repo.getCompanyMenus(
        companyId,
      );
    } catch (err: any) {
      console.error(
        '[TEAM ACCESS] COMPANY MENU ERROR:',
        err,
      );

      throw new InternalServerErrorException(
        'Gagal mengambil menu Company',
      );
    }
  }

  /* ============================================================
     GET COMPANY ROLES
  ============================================================ */

  async getCompanyRoles(
    companyId: string,
  ) {
    if (!companyId) {
      throw new ForbiddenException(
        'Company tidak ditemukan',
      );
    }

    try {
      return await this.repo.getCompanyRoles(
        companyId,
      );
    } catch (err: any) {
      console.error(
        '[TEAM ACCESS] COMPANY ROLES ERROR:',
        err,
      );

      if (
        err?.message ===
        'Company tidak ditemukan'
      ) {
        throw new NotFoundException(
          'Company tidak ditemukan',
        );
      }

      throw new InternalServerErrorException(
        'Gagal mengambil role Company',
      );
    }
  }

  /* ============================================================
     GET UNIT MENUS
  ============================================================ */

  async getUnitMenus(
    companyId: string,
    unitId: string,
  ) {
    if (!companyId) {
      throw new ForbiddenException(
        'Company tidak ditemukan',
      );
    }

    if (!unitId) {
      throw new BadRequestException(
        'Unit ID wajib diisi',
      );
    }

    try {
      const exists =
        await this.repo.unitBelongsToCompany(
          unitId,
          companyId,
        );

      if (!exists) {
        throw new ForbiddenException(
          'Unit tidak termasuk dalam Company',
        );
      }

      return await this.repo.getUnitMenus(
        companyId,
        unitId,
      );
    } catch (err: any) {
      if (
        err instanceof
        ForbiddenException
      ) {
        throw err;
      }

      if (
        err?.message ===
        'Unit tidak ditemukan'
      ) {
        throw new NotFoundException(
          'Unit tidak ditemukan',
        );
      }

      console.error(
        '[TEAM ACCESS] UNIT MENU ERROR:',
        err,
      );

      throw new InternalServerErrorException(
        'Gagal mengambil menu Unit',
      );
    }
  }

  /* ============================================================
     CREATE TEAM ACCESS

     Team Access TIDAK membuat akun.

     Akun user dibuat oleh proses approval Manpower.

     Payload:
     {
       manpower_id,
       jabatan_id,
       company_role_id,
       permissions
     }

     Tidak ada:
       initial_password
  ============================================================ */

  async createAccess(
    companyId: string,
    requestedBy: string,
    dto: any,
  ) {
    if (!companyId) {
      throw new ForbiddenException(
        'Company tidak ditemukan',
      );
    }

    if (!dto?.manpower_id) {
      throw new BadRequestException(
        'Manpower wajib dipilih',
      );
    }

    if (!dto?.jabatan_id) {
      throw new BadRequestException(
        'Jabatan wajib dipilih',
      );
    }

    if (!dto?.company_role_id) {
      throw new BadRequestException(
        'Role Company wajib dipilih',
      );
    }

    if (!isValidPermissionConfig(dto.permissions)) {
      throw new BadRequestException('Format izin menu tidak valid');
    }

    try {
      return await this.repo.submitAccessRequest(
        companyId,
        requestedBy,
        {
          ...dto,

          company_role_id:
            String(
              dto.company_role_id,
            ).trim(),
        },
        'create',
      );
    } catch (err: any) {
      if (err instanceof BadRequestException || err instanceof NotFoundException || err instanceof ForbiddenException) {
        throw err;
      }
      console.error(
        '[TEAM ACCESS] CREATE ERROR:',
        err,
      );

      if (err?.constraint === 'uq_company_team_access_request_pending' || String(err?.message ?? '').includes('menunggu approval')) {
        throw new BadRequestException('Masih ada permintaan akses untuk karyawan ini yang menunggu approval');
      }

      if (
        err?.code === '23505'
      ) {
        throw new BadRequestException(
          'Role atau akses user sudah terdaftar',
        );
      }

      if (
        err?.code === '23503'
      ) {
        throw new BadRequestException(
          'Role Company atau data relasi tidak valid',
        );
      }

      if (String(err?.message ?? '').includes('Manpower tidak ditemukan')) {
        throw new NotFoundException(
          'Manpower tidak ditemukan',
        );
      }

      if (
        err?.message ===
        'Akun belum tersedia'
      ) {
        throw new BadRequestException(
          'Manpower belum memiliki akun. Akun dibuat setelah approval.',
        );
      }

      if (
        err?.message ===
        'Role Company tidak ditemukan'
      ) {
        throw new NotFoundException(
          'Role Company tidak ditemukan',
        );
      }

      if (
        err?.message ===
        'Scope Role tidak valid'
      ) {
        throw new BadRequestException(
          'Role yang dipilih bukan role dengan scope COMPANY',
        );
      }

      if (
        err?.message ===
        'Placement manpower tidak valid'
      ) {
        throw new BadRequestException(
          'Placement karyawan tidak valid',
        );
      }

      if (
        err?.message ===
        'Unit manpower tidak valid'
      ) {
        throw new BadRequestException(
          'Unit karyawan tidak valid',
        );
      }

      if (
        err?.message ===
        'Unit manpower tidak termasuk Company'
      ) {
        throw new ForbiddenException(
          'Unit karyawan tidak termasuk dalam Company ini',
        );
      }

      throw new InternalServerErrorException(
        'Gagal memberikan akses',
      );
    }
  }

  /* ============================================================
     UPDATE TEAM ACCESS

     Payload:
     {
       jabatan_id?,
       company_role_id?,
       permissions?
     }

     Tidak menangani password.
  ============================================================ */

  async updateAccess(
    companyId: string,
    manpowerId: string,
    requestedBy: string,
    dto: any,
  ) {
    if (!companyId) {
      throw new ForbiddenException(
        'Company tidak ditemukan',
      );
    }

    if (!manpowerId) {
      throw new BadRequestException(
        'Manpower ID tidak valid',
      );
    }

    if (dto?.permissions !== undefined && !isValidPermissionConfig(dto.permissions)) {
      throw new BadRequestException('Format izin menu tidak valid');
    }

    if (
      dto?.company_role_id !==
        undefined && !String(dto.company_role_id).trim()
    ) {
      throw new BadRequestException(
        'Role Company tidak valid',
      );
    }

    try {
      if (!dto?.company_role_id || !isValidPermissionConfig(dto?.permissions)) {
        throw new BadRequestException('Role Company dan izin menu wajib dilengkapi');
      }

      return await this.repo.submitAccessRequest(
        companyId,
        requestedBy,
        {
          manpower_id: manpowerId,
          ...dto,

          ...(dto?.company_role_id !==
          undefined
            ? {
                company_role_id:
                  String(
                    dto.company_role_id,
                  ).trim(),
              }
            : {}),
        },
        'update',
      );
    } catch (err: any) {
      if (err instanceof BadRequestException || err instanceof NotFoundException || err instanceof ForbiddenException) {
        throw err;
      }
      console.error(
        '[TEAM ACCESS] UPDATE ERROR:',
        err,
      );

      if (err?.constraint === 'uq_company_team_access_request_pending' || String(err?.message ?? '').includes('menunggu approval')) {
        throw new BadRequestException('Masih ada permintaan akses untuk karyawan ini yang menunggu approval');
      }

      if (
        err?.code === '23505'
      ) {
        throw new BadRequestException(
          'Role atau akses user sudah terdaftar',
        );
      }

      if (
        err?.code === '23503'
      ) {
        throw new BadRequestException(
          'Role Company atau data relasi tidak valid',
        );
      }

      if (String(err?.message ?? '').includes('Manpower tidak ditemukan')) {
        throw new NotFoundException(
          'Manpower tidak ditemukan',
        );
      }

      if (
        err?.message ===
        'Akun belum tersedia'
      ) {
        throw new BadRequestException(
          'Karyawan belum memiliki akun. Akun dibuat setelah approval.',
        );
      }

      if (
        err?.message ===
        'Role Company tidak ditemukan'
      ) {
        throw new NotFoundException(
          'Role Company tidak ditemukan',
        );
      }

      if (
        err?.message ===
        'Role Company bukan milik Company ini'
      ) {
        throw new ForbiddenException(
          'Role Company tidak termasuk dalam Company ini',
        );
      }

      if (
        err?.message ===
        'Placement manpower tidak valid'
      ) {
        throw new BadRequestException(
          'Placement karyawan tidak valid',
        );
      }

      if (
        err?.message ===
        'Unit manpower tidak valid'
      ) {
        throw new BadRequestException(
          'Unit karyawan tidak valid',
        );
      }

      if (
        err?.message ===
        'Unit manpower tidak termasuk Company'
      ) {
        throw new ForbiddenException(
          'Unit karyawan tidak termasuk dalam Company ini',
        );
      }

      throw new InternalServerErrorException(
        'Gagal memperbarui akses',
      );
    }
  }

  /* ============================================================
     REVOKE ACCESS

     Hanya mencabut Company Role dan permission.

     Akun user tetap ada.
  ============================================================ */

  async revokeAccess(
    companyId: string,
    userId: string,
  ) {
    if (!companyId) {
      throw new ForbiddenException(
        'Company tidak ditemukan',
      );
    }

    if (!userId) {
      throw new BadRequestException(
        'User ID tidak valid',
      );
    }

    try {
      const exists =
        await this.repo.userBelongsToCompany(
          userId,
          companyId,
        );

      if (!exists) {
        throw new ForbiddenException(
          'Akses ditolak',
        );
      }

      return await this.repo.revokeAccess(
        userId,
        companyId,
      );
    } catch (err: any) {
      if (
        err instanceof
        ForbiddenException
      ) {
        throw err;
      }

      console.error(
        '[TEAM ACCESS] REVOKE ERROR:',
        err,
      );

      throw new InternalServerErrorException(
        'Gagal mencabut akses',
      );
    }
  }

  /* ============================================================
     TOGGLE ACTIVE

     Pengaturan status akun tetap dipisahkan dari
     reset password.

     Catatan:
     Akun hanya boleh sudah ada terlebih dahulu.
  ============================================================ */

  async toggleAccess(
    companyId: string,
    userId: string,
  ) {
    if (!companyId) {
      throw new ForbiddenException(
        'Company tidak ditemukan',
      );
    }

    if (!userId) {
      throw new BadRequestException(
        'User ID tidak valid',
      );
    }

    try {
      const exists =
        await this.repo.userBelongsToCompany(
          userId,
          companyId,
        );

      if (!exists) {
        throw new ForbiddenException(
          'Akses ditolak',
        );
      }

      return await this.repo.toggleAccess(
        userId,
        companyId,
      );
    } catch (err: any) {
      if (
        err instanceof
        ForbiddenException
      ) {
        throw err;
      }

      console.error(
        '[TEAM ACCESS] TOGGLE ERROR:',
        err,
      );

      throw new InternalServerErrorException(
        'Gagal mengubah status akun',
      );
    }
  }
}
