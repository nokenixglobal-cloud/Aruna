//===============================================================
// apps\api\src\koperasi\anggota-mutasi\anggota-mutasi.service.ts
//===============================================================

import {
  Injectable,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  Repository,
  DeepPartial,
  In,
  Between,
  DataSource,
} from "typeorm";

import {
  AnggotaMutasi,
  JenisMutasiAnggota,
  StatusAnggotaMutasi,
  StatusApprovalMutasi,
} from "./entities/anggota-mutasi.entity";

import { CreateAnggotaMutasiDto } from "./dto/create-anggota-mutasi.dto";
import { Anggota } from "../anggota/entities/anggota.entity";
import { ApprovalEngineService } from "../../core/approval-engine/approval-engine.service";

@Injectable()
export class AnggotaMutasiService {
  constructor(
    @InjectRepository(AnggotaMutasi)
    private readonly mutasiRepo: Repository<AnggotaMutasi>,

    @InjectRepository(Anggota)
    private readonly anggotaRepo: Repository<Anggota>,
    private readonly dataSource: DataSource,
    private readonly approvalEngine: ApprovalEngineService,
  ) {}

  /* ================= CREATE DRAFT ================= */
  async create(
    dto: CreateAnggotaMutasiDto,
    userId: string,
    companyId: string,
  ) {
    const anggota = await this.anggotaRepo.findOne({
      where: { id: dto.anggota_id, company_id: companyId },
    });

    if (!anggota) {
      throw new BadRequestException(
        "Anggota tidak ditemukan"
      );
    }

    const existingProcess =
      await this.mutasiRepo.findOne({
        where: {
          anggota_id: dto.anggota_id,
          status_approval: In([
            StatusApprovalMutasi.DRAFT,
            StatusApprovalMutasi.PENDING,
          ]),
        },
      });

    if (existingProcess) {
      throw new BadRequestException(
        "Anggota masih memiliki proses mutasi yang belum selesai"
      );
    }

    if (dto.jenis_mutasi === "perubahan_status") {
      if (!dto.status_sebelum || !dto.status_sesudah) {
        throw new BadRequestException(
          "Status sebelum dan sesudah wajib diisi"
        );
      }

      if (dto.status_sebelum === dto.status_sesudah) {
        throw new BadRequestException(
          "Status sebelum dan sesudah tidak boleh sama"
        );
      }

      const currentStatus = this.toMutationStatus(anggota.status);
      if (String(currentStatus) !== String(dto.status_sebelum)) {
        throw new BadRequestException("Status anggota berubah. Muat ulang data sebelum membuat mutasi.");
      }
    }

    if (
      dto.jenis_mutasi === "masuk" &&
      dto.status_sesudah !== "aktif"
    ) {
      throw new BadRequestException(
        "Mutasi MASUK harus berstatus AKTIF"
      );
    }

    if (dto.jenis_mutasi === "masuk" && anggota.status !== "nonaktif") {
      throw new BadRequestException("Mutasi masuk hanya dapat dibuat untuk anggota nonaktif.");
    }
    if (dto.jenis_mutasi === "masuk" && String(dto.status_sebelum) !== StatusAnggotaMutasi.PASIF) {
      throw new BadRequestException("Mutasi masuk harus mencatat status awal anggota sebagai pasif.");
    }

    if (
      dto.jenis_mutasi === "keluar" &&
      dto.status_sesudah !== "keluar"
    ) {
      throw new BadRequestException(
        "Mutasi KELUAR harus berstatus KELUAR"
      );
    }

    if (dto.jenis_mutasi === "keluar" && anggota.status !== "aktif") {
      throw new BadRequestException("Mutasi keluar hanya dapat dibuat untuk anggota aktif.");
    }
    if (dto.jenis_mutasi === "keluar" && String(dto.status_sebelum) !== StatusAnggotaMutasi.AKTIF) {
      throw new BadRequestException("Mutasi keluar harus mencatat status awal anggota sebagai aktif.");
    }

    // ================= GENERATE NOMOR MUTASI (FIX) =================
    const today = new Date();
    const ymd = today.toISOString().slice(0, 10).replace(/-/g, "");

    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const countToday = await this.mutasiRepo.count({
      where: {
        created_at: Between(startOfDay, endOfDay),
        anggota: {
          company_id: anggota.company_id,
        },
      },
    });

    const nomor_mutasi = `MTS-${ymd}-${String(countToday + 1).padStart(4, "0")}`;
    // ===============================================================

    const payload: DeepPartial<AnggotaMutasi> = {
      anggota: { id: dto.anggota_id },
      nomor_mutasi,
      jenis_mutasi:
        dto.jenis_mutasi as unknown as JenisMutasiAnggota,

      status_sebelum: dto.status_sebelum
        ? (dto.status_sebelum as unknown as StatusAnggotaMutasi)
        : null,

      status_sesudah:
        dto.status_sesudah as unknown as StatusAnggotaMutasi,

      tanggal_efektif: new Date(dto.tanggal_efektif),
      alasan: dto.alasan?.trim() || null,
      keterangan: dto.keterangan?.trim() || null,

      // snapshot & simulasi (aman walau null)
      snapshot_total_simpanan: null,
      snapshot_shu_berjalan: null,
      snapshot_periode: null,
      estimasi_shu_final: null,
      estimasi_dampak_shu: null,

      created_by: userId ?? null,
      status_approval: StatusApprovalMutasi.DRAFT,
      sumber_mutasi: dto.sumber_mutasi?.trim() || "manual",
    };

    return this.mutasiRepo.save(payload);
  }

  private toMutationStatus(status: string): StatusAnggotaMutasi | null {
    if (status === "aktif") return StatusAnggotaMutasi.AKTIF;
    if (status === "nonaktif") return StatusAnggotaMutasi.PASIF;
    if (status === "keluar") return StatusAnggotaMutasi.KELUAR;
    return null;
  }

  /* ================= SUBMIT ================= */
  async submit(mutasiId: string, companyId: string, requesterId: string) {
    return this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT mutation.id, mutation.jenis_mutasi, mutation.status_approval,
                member.company_id
         FROM koperasi.anggota_mutasi mutation
         INNER JOIN koperasi.anggota member ON member.id = mutation.anggota_id
         WHERE mutation.id = $1::uuid AND member.company_id = $2::uuid
         FOR UPDATE OF mutation, member`,
        [mutasiId, companyId],
      );
      const mutation = rows?.[0];
      if (!mutation) throw new BadRequestException("Draf mutasi anggota tidak ditemukan.");
      if (mutation.status_approval !== StatusApprovalMutasi.DRAFT) {
        throw new BadRequestException("Hanya draf yang dapat diajukan.");
      }

      const routeSuffixByType: Record<string, string> = {
        masuk: "/anggota-shu/mutasi/mutasi-masuk",
        keluar: "/anggota-shu/mutasi/mutasi-keluar",
        perubahan_status: "/anggota-shu/mutasi/perubahan-status",
      };
      const suffix = routeSuffixByType[String(mutation.jenis_mutasi)];
      if (!suffix) throw new BadRequestException("Jenis mutasi tidak didukung Approval Engine.");

      const menuRows = await manager.query(
        `SELECT menu.id, menu.route
         FROM core.menus menu
         LEFT JOIN companies.approval_config system_config
           ON system_config.company_id IS NULL AND system_config.menu_id = menu.id
         LEFT JOIN companies.approval_config company_config
           ON company_config.company_id = $3::uuid AND company_config.menu_id = menu.id
         WHERE regexp_replace(LOWER(BTRIM(COALESCE(menu.route, ''))), '/+$', '') LIKE $1
            OR regexp_replace(LOWER(BTRIM(COALESCE(menu.route, ''))), '/+$', '') LIKE $2
         ORDER BY CASE
                    WHEN system_config.support_approval = TRUE AND company_config.need_approval = TRUE THEN 0
                    WHEN system_config.support_approval = TRUE THEN 1
                    ELSE 2
                  END,
                  CASE
                    WHEN regexp_replace(LOWER(BTRIM(COALESCE(menu.route, ''))), '/+$', '') LIKE $1 THEN 0
                    ELSE 1
                  END,
                  LENGTH(menu.route) ASC
         LIMIT 1`,
        [`%${suffix}`, "%/anggota-shu/mutasi", companyId],
      );
      const menuId = menuRows?.[0]?.id;
      if (!menuId) {
        throw new BadRequestException(`Menu untuk mutasi ${mutation.jenis_mutasi} belum terdaftar di master menu.`);
      }

      const context = {
        company_id: companyId,
        menu_id: String(menuId),
        reference_id: mutasiId,
        requester_id: requesterId,
      };
      const result = await this.approvalEngine.startApproval(context, undefined, manager);

      if (result.required) {
        await manager.query(
          `UPDATE koperasi.anggota_mutasi
           SET status_approval = 'pending'
           WHERE id = $1::uuid AND status_approval = 'draft'`,
          [mutasiId],
        );
        return { ...result, status_approval: StatusApprovalMutasi.PENDING };
      }

      const processed = await this.approvalEngine.processWithoutApproval(context, manager);
      return {
        ...result,
        status: "APPROVED",
        status_approval: StatusApprovalMutasi.APPROVED,
        message: "Mutasi diproses langsung karena approval tidak diaktifkan.",
        result: processed,
      };
    });
  }

  /* ================= BATALKAN DRAFT ================= */  
  async deleteDraft(id: string, companyId: string) {
    const draft = await this.mutasiRepo.findOne({
      where: {
        id,
        anggota: { company_id: companyId },
        status_approval: StatusApprovalMutasi.DRAFT,
      },
    });

    if (!draft) {
      throw new BadRequestException(
        'Draf tidak ditemukan atau sudah diajukan'
      );
    }

    await this.mutasiRepo.delete(id);
    return { success: true };
  }

  /* ================= LIST ================= */
  async findAll(companyId: string) {
    return this.mutasiRepo.query(`
      SELECT
        m.id,
COALESCE(
  m.nomor_mutasi,
  'MTS-' ||
  TO_CHAR(m.created_at, 'YYYYMMDD') ||
  '-' ||
  UPPER(SUBSTRING(m.id::text, 1, 4))
) AS nomor_mutasi,
        m.tanggal_efektif AS tanggal,
        a.nama            AS anggota,
        m.jenis_mutasi    AS jenis,
        m.alasan, 
        m.status_approval AS status,
        COALESCE(m.estimasi_dampak_shu, 0) AS dampak_shu,
        COALESCE(u.nama, 'Sistem') AS dibuat_oleh
      FROM koperasi.anggota_mutasi m
      JOIN koperasi.anggota a ON a.id = m.anggota_id
      LEFT JOIN core.users u ON u.id = m.created_by
      WHERE a.company_id = $1
      ORDER BY m.created_at DESC
    `, [companyId]);
  }

  /* ================= CHECK DRAFT ================= */
  async checkDraft(anggotaId: string, companyId: string) {
    if (!anggotaId || anggotaId === "null") {
      return { hasDraft: false, draftId: null, status: null, message: null };
    }    
    const active = await this.mutasiRepo.findOne({
      where: {
        anggota_id: anggotaId,
          anggota: { company_id: companyId },
        status_approval: In([
          StatusApprovalMutasi.DRAFT,
          StatusApprovalMutasi.PENDING,
        ]),
      },
      order: { created_at: "DESC" },
    });

    if (!active) {
      return { hasDraft: false, draftId: null, message: null };
    }

    return {
      hasDraft: true,
      draftId: active.id,
      status: active.status_approval,
      message:
        "Anggota masih memiliki proses mutasi yang belum selesai",
    };
  }

  /* ================= DETAIL ================= */
  async findOne(id: string, companyId: string) {
    const data = await this.mutasiRepo.findOne({
      where: { id, anggota: { company_id: companyId } },
      relations: ["anggota"],
    });

    if (!data) {
      throw new BadRequestException(
        "Data mutasi tidak ditemukan"
      );
    }

    return data;
  }

  /* ================= RIWAYAT PER ANGGOTA ================= */
  async findByAnggota(anggotaId: string, companyId: string) {
    return this.mutasiRepo.find({
      where: { anggota_id: anggotaId, anggota: { company_id: companyId } },
      order: { created_at: "DESC" },
    });
  }

}
