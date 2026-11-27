//======================================================
// apps\api\src\company-hrd\manpower\manpower.service.ts
//======================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import { ManpowerRepository } from './repositories/manpower.repository';
import { ApprovalEngineService } from '../../core/approval-engine/approval-engine.service';

import { CreateManpowerDto } from './dto/create.manpower.dto';
import { UpdateManpowerDto } from './dto/update.manpower.dto';

import * as argon2 from 'argon2';

@Injectable()
export class ManpowerService {

  constructor(
    private readonly repo: ManpowerRepository,
    private readonly dataSource: DataSource,
    private readonly approvalEngine: ApprovalEngineService,
  ) {}

  /* =====================================================
     LIST
  ===================================================== */

  list(
    companyId: string,
    unitId?: string,
  ) {
    return this.repo.list(
      companyId,
      unitId,
    );
  }

  /* =====================================================
     DETAIL
  ===================================================== */

  async detail(
    companyId: string,
    id: string,
  ) {
    const data =
      await this.repo.detail(
        companyId,
        id,
      );

    if (!data) {
      throw new NotFoundException(
        'Man Power tidak ditemukan',
      );
    }

    return data;
  }

  /* =====================================================
     CREATE

     CREATE HANYA:
       1. Simpan manpower
       2. Status = pending
     3. Buat request melalui Approval Engine

     TIDAK:
       - membuat core.users
       - membuat user_id
       - membuat role
       - membuat permission

     Akun dibuat oleh:
       core/approval-engine/handlers/manpower-approval.handler.ts

     saat pimpinan APPROVE.
  ===================================================== */

  async create(
    companyId: string,
    userId: string,
    dto: CreateManpowerDto,
  ) {
    try {

      const manpowerEmail = dto.email?.trim().toLowerCase();
      if (
        !manpowerEmail ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(manpowerEmail)
      ) {
        throw new BadRequestException(
          'Email valid wajib diisi untuk mengirim tautan pembuatan akun setelah approval',
        );
      }

      /* =================================================
         PENEMPATAN
      ================================================= */

      const isCompany =
        dto.unit_id === 'COMPANY' ||
        !dto.unit_id;

      const unitUsahaId =
        isCompany
          ? null
          : dto.unit_id;

      /* =================================================
         PAYLOAD DATABASE
      ================================================= */

      const finalDto: any = {
        ...dto,

        // Keep the authenticated submitter on the manpower record as well as
        // on the Approval Engine request, so the detail resolves the submitter.
        created_by: userId,

        email: manpowerEmail,

        unit_usaha_id:
          unitUsahaId,

        penempatan_type:
          isCompany
            ? 'company'
            : 'unit',
      };

      /*
       * unit_id hanya input API.
       * Database memakai unit_usaha_id.
       */

      delete finalDto.unit_id;

      /* =================================================
         CREATE MANPOWER
      ================================================= */

      const creation = await this.dataSource.transaction(async (manager) => {
        const manpower = await this.repo.createManpower(
          companyId,
          finalDto,
          manager,
        );

        const menuRows = await manager.query(
          `SELECT id FROM core.menus
           WHERE is_active = TRUE
             AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/hr-payroll/manpower'
           ORDER BY is_base_menu DESC, order_number ASC
           LIMIT 1`,
        );
        const menuId = menuRows?.[0]?.id;
        if (!menuId) {
          throw new ConflictException('Menu Manpower tidak ditemukan pada konfigurasi menu.');
        }

        const approvalContext = {
          company_id: companyId,
          menu_id: String(menuId),
          reference_id: manpower.id,
          requester_id: userId,
        };
        const approval = await this.approvalEngine.startApproval(approvalContext, undefined, manager);

        if (approval.required && approval.request_id) {
          return {
            response: {
              ...manpower,
              approval_status: 'pending',
              approval_request_id: approval.request_id,
              approval_current_step: approval.current_step ?? null,
            },
            context: null,
            postCommitResult: null,
          };
        }

        if (approval.required) {
          throw new ConflictException('Approval Manpower belum aktif. Aktifkan konfigurasi approval dan workflow untuk menu Manpower.');
        }

        const postCommitResult = await this.approvalEngine.processWithoutApproval(
          approvalContext,
          manager,
        );

        return {
          response: {
            ...manpower,
            status: 'approved',
            approval_status: 'approved',
            approval_required: false,
            approval_request_id: null,
            approval_current_step: null,
          },
          context: approvalContext,
          postCommitResult,
        };
      });

      if (creation.context && creation.postCommitResult) {
        const postCommitFields = await this.approvalEngine.afterDirectProcessing(
          creation.context,
          creation.postCommitResult,
        );
        return { ...creation.response, ...postCommitFields };
      }

      return creation.response;

    } catch (err: any) {

      /* =================================================
         DUPLICATE EMAIL
      ================================================= */

      if (
        err?.code === '23505' &&
        (
          err?.constraint ===
            'company_manpower_company_email_unique' ||
          err?.constraint ===
            'IDX_company_manpower_email'
        )
      ) {
        throw new BadRequestException(
          'Email sudah terdaftar sebagai Man Power',
        );
      }

      throw err;
    }
  }

  /* =====================================================
     UPDATE

     Update tidak membuat akun.

     Jika manpower sudah approved,
     perubahan data tetap tidak otomatis
     membuat akun baru.
  ===================================================== */

  async update(
    companyId: string,
    id: string,
    dto: UpdateManpowerDto,
  ) {
    const updated =
      await this.repo.update(
        companyId,
        id,
        dto,
      );

    if (!updated) {
      throw new NotFoundException(
        'Man Power tidak ditemukan',
      );
    }

    return updated;
  }

  /* =====================================================
     DELETE
  ===================================================== */

  async remove(
    companyId: string,
    id: string,
  ) {
    const exists =
      await this.repo.exists(
        companyId,
        id,
      );

    if (!exists) {
      throw new ForbiddenException(
        'Akses ditolak',
      );
    }

    let removed: boolean;
    try {
      removed = await this.repo.remove(companyId, id);
    } catch (error: any) {
      if (String(error?.message ?? '').includes('Akun ini masih terhubung')) {
        throw new BadRequestException(error.message);
      }
      if (String(error?.message ?? '').includes('Company lain')) {
        throw new ForbiddenException(error.message);
      }
      throw error;
    }
    if (!removed) {
      throw new NotFoundException('Man Power tidak ditemukan');
    }

    return {
      ok: true,
    };
  }

  /* =====================================================
     DELETE DENGAN PASSWORD OWNER
  ===================================================== */

  async removeWithPassword(
    companyId: string,
    user: any,
    id: string,
    password: string,
  ) {

    if (!password?.trim()) {
      throw new BadRequestException(
        'Password wajib diisi',
      );
    }

    /* =================================================
       OWNER ONLY
    ================================================= */

    if (
      user?.role !== 'owner'
    ) {
      throw new ForbiddenException(
        'Hanya owner yang boleh menghapus Man Power',
      );
    }

    /* =================================================
       USER
    ================================================= */

    const userData =
      await this.repo.findUserById(
        user.id,
      );

    if (!userData) {
      throw new ForbiddenException(
        'User tidak ditemukan',
      );
    }

    /* =================================================
       VERIFY PASSWORD
    ================================================= */

    const match =
      await argon2.verify(
        userData.password_hash,
        password,
      );

    if (!match) {
      throw new ForbiddenException(
        'Password salah',
      );
    }

    /* =================================================
       MANPOWER
    ================================================= */

    const exists =
      await this.repo.exists(
        companyId,
        id,
      );

    if (!exists) {
      throw new NotFoundException(
        'Man Power tidak ditemukan',
      );
    }

    /* =================================================
       DELETE
    ================================================= */

    let removed: boolean;
    try {
      removed = await this.repo.remove(companyId, id);
    } catch (error: any) {
      if (String(error?.message ?? '').includes('Akun ini masih terhubung')) {
        throw new BadRequestException(error.message);
      }
      if (String(error?.message ?? '').includes('Company lain')) {
        throw new ForbiddenException(error.message);
      }
      throw error;
    }
    if (!removed) {
      throw new NotFoundException('Man Power tidak ditemukan');
    }

    return {
      ok: true,
    };
  }

  async offboardWithPassword(
    companyId: string,
    user: any,
    id: string,
    password: string,
  ) {
    if (!password?.trim()) {
      throw new BadRequestException('Password wajib diisi');
    }
    if (user?.role !== 'owner') {
      throw new ForbiddenException('Hanya owner yang boleh menonaktifkan Manpower');
    }

    const userData = await this.repo.findUserById(user.id);
    if (!userData || !(await argon2.verify(userData.password_hash, password))) {
      throw new ForbiddenException('Password owner salah atau akun tidak ditemukan');
    }

    try {
      const result = await this.repo.offboard(companyId, id, String(user.id));
      if (!result) throw new NotFoundException('Manpower tidak ditemukan');
      return result;
    } catch (error: any) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException || error instanceof BadRequestException) {
        throw error;
      }
      if (String(error?.message ?? '').includes('Hanya Manpower')) {
        throw new BadRequestException(error.message);
      }
      if (String(error?.message ?? '').includes('Role BUYER')) {
        throw new BadRequestException(error.message);
      }
      if (String(error?.message ?? '').includes('Akun ini masih terhubung')) {
        throw new BadRequestException(error.message);
      }
      if (String(error?.message ?? '').includes('Company lain')) {
        throw new ForbiddenException(error.message);
      }
      throw error;
    }
  }
}
