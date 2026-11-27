// ==========================================================
// apps/api/src/system/approval-config/approval-config.service.ts
// ==========================================================

import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  ApprovalConfigRepository,
} from './repositories/approval-config.repository';

import {
  UpdateApprovalConfigDto,
} from './dto/update-approval-config.dto';


@Injectable()
export class ApprovalConfigService {

  constructor(
    private readonly repo:
      ApprovalConfigRepository,
  ) {}


  // ========================================================
  // LIST GLOBAL CONFIGURATION
  //
  // Mengambil seluruh konfigurasi approval GLOBAL.
  // ========================================================

  async list() {

    return this.repo.list();
  }


  // ========================================================
  // DETAIL BY MENU
  //
  // Mengambil konfigurasi global berdasarkan menu.
  // ========================================================

  async detail(
    menuId: string,
  ) {

    const config =
      await this.repo.findByMenu(
        menuId,
      );


    if (!config) {

      throw new NotFoundException(
        'Konfigurasi approval tidak ditemukan',
      );
    }


    return config;
  }


  // ========================================================
  // CREATE / UPDATE
  //
  // Mengatur capability approval global.
  //
  // Tidak ada approval_level.
  // ========================================================

  async upsert(
    menuId: string,
    dto: UpdateApprovalConfigDto,
  ) {

    return this.repo.upsert(
      menuId,
      dto,
    );
  }


  // ========================================================
  // ENABLE
  //
  // Mengaktifkan capability approval pada menu.
  // ========================================================

  async enable(
    menuId: string,
  ) {

    return this.repo.enable(
      menuId,
    );
  }


  // ========================================================
  // DISABLE
  //
  // Menonaktifkan capability approval pada menu.
  // ========================================================

  async disable(
    menuId: string,
  ) {

    return this.repo.disable(
      menuId,
    );
  }


  // ========================================================
  // DELETE
  //
  // Menghapus konfigurasi GLOBAL berdasarkan ID.
  // ========================================================

  async remove(
    id: string,
  ) {

    await this.repo.remove(
      id,
    );


    return {
      ok: true,
    };
  }


  // ========================================================
  // CHECK GLOBAL SUPPORT
  //
  // Digunakan module lain untuk mengetahui apakah
  // sebuah menu menyediakan capability approval.
  //
  // true  = support approval
  // false = tidak support approval
  //
  // Tidak menentukan apakah company menggunakan approval.
  // ========================================================

  async supportsApproval(
    menuId: string,
  ): Promise<boolean> {

    return this.repo.supportsApproval(
      menuId,
    );
  }
}