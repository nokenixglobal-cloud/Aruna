// ======================================================================
// apps/api/src/system/approval-config/repositories/approval-config.repository.ts
// ======================================================================

import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  Repository,
} from 'typeorm';

import {
  InjectRepository,
} from '@nestjs/typeorm';

import {
  ApprovalConfig,
} from '../entities/approval-config.entity';

import {
  UpdateApprovalConfigDto,
} from '../dto/update-approval-config.dto';


@Injectable()
export class ApprovalConfigRepository {

  constructor(
    @InjectRepository(ApprovalConfig)
    private readonly repo:
      Repository<ApprovalConfig>,
  ) {}


  // ==========================================================
  // LIST GLOBAL CONFIGURATION
  //
  // Hanya mengambil konfigurasi SYSTEM / GLOBAL.
  //
  // company_id = NULL
  // ==========================================================

  async list(): Promise<ApprovalConfig[]> {

    return this.repo
      .createQueryBuilder('config')
      .where(
        'config.company_id IS NULL',
      )
      .orderBy(
        'config.created_at',
        'DESC',
      )
      .getMany();
  }


  // ==========================================================
  // DETAIL BY MENU
  //
  // Hanya konfigurasi global.
  // ==========================================================

  async findByMenu(
    menuId: string,
  ): Promise<ApprovalConfig | null> {

    return this.repo
      .createQueryBuilder('config')
      .where(
        'config.menu_id = :menuId',
        {
          menuId,
        },
      )
      .andWhere(
        'config.company_id IS NULL',
      )
      .getOne();
  }


  // ==========================================================
  // FIND GLOBAL CONFIG BY ID
  // ==========================================================

  async findById(
    id: string,
  ): Promise<ApprovalConfig | null> {

    return this.repo
      .createQueryBuilder('config')
      .where(
        'config.id = :id',
        {
          id,
        },
      )
      .andWhere(
        'config.company_id IS NULL',
      )
      .getOne();
  }


  // ==========================================================
  // CREATE / UPDATE GLOBAL CONFIGURATION
  //
  // GLOBAL APPROVAL CONFIG hanya menentukan:
  //
  // support_approval
  // workflow_mode
  //
  // Tidak ada approval_level lagi.
  //
  // Urutan / step approval berada di:
  //
  // companies.approval_workflows
  // ==========================================================

  async upsert(
    menuId: string,
    dto: UpdateApprovalConfigDto,
  ): Promise<ApprovalConfig> {

    let config =
      await this.findByMenu(
        menuId,
      );


    // ========================================================
    // CREATE
    // ========================================================

    if (!config) {

      config =
        this.repo.create({

          company_id:
            null,

          menu_id:
            menuId,

          support_approval:
            dto.support_approval,

          workflow_mode:
            dto.support_approval
              ? dto.workflow_mode ?? 'SEQ'
              : 'SEQ',

          need_approval:
            false,

        });

    }


    // ========================================================
    // UPDATE
    // ========================================================

    else {

      config.support_approval =
        dto.support_approval;


      /*
       * Workflow hanya relevan apabila
       * menu mendukung approval.
       *
       * Jika disabled, selalu kembali
       * ke default SEQ.
       */

      config.workflow_mode =
        dto.support_approval
          ? dto.workflow_mode ??
            config.workflow_mode ??
            'SEQ'
          : 'SEQ';


      /*
       * System/global configuration
       * tidak menentukan apakah company
       * benar-benar menggunakan approval.
       */

      config.need_approval =
        false;


      config.updated_at =
        new Date();
    }


    return this.repo.save(
      config,
    );
  }


  // ==========================================================
  // ENABLE SUPPORT APPROVAL
  // ==========================================================

  async enable(
    menuId: string,
  ): Promise<ApprovalConfig> {

    return this.upsert(
      menuId,
      {
        support_approval:
          true,

        workflow_mode:
          'SEQ',
      },
    );
  }


  // ==========================================================
  // DISABLE SUPPORT APPROVAL
  // ==========================================================

  async disable(
    menuId: string,
  ): Promise<ApprovalConfig> {

    return this.upsert(
      menuId,
      {
        support_approval:
          false,

        workflow_mode:
          'SEQ',
      },
    );
  }


  // ==========================================================
  // DELETE GLOBAL CONFIGURATION
  // ==========================================================

  async remove(
    id: string,
  ): Promise<void> {

    const result =
      await this.repo.delete({
        id,
      });


    if (
      !result.affected
    ) {

      throw new NotFoundException(
        'Konfigurasi approval tidak ditemukan',
      );
    }
  }


  // ==========================================================
  // CHECK GLOBAL APPROVAL SUPPORT
  //
  // true
  //   = menu memiliki capability approval
  //
  // false
  //   = menu tidak memiliki capability approval
  //
  // Method ini TIDAK menentukan:
  // - company menggunakan approval atau tidak
  // - siapa approver
  // - jumlah step
  // - urutan approval
  // ==========================================================

  async supportsApproval(
    menuId: string,
  ): Promise<boolean> {

    const config =
      await this.findByMenu(
        menuId,
      );


    return (
      config?.support_approval === true
    );
  }
}