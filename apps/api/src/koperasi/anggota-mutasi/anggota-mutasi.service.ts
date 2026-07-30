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
} from "typeorm";

import {
  AnggotaMutasi,
  JenisMutasiAnggota,
  StatusAnggotaMutasi,
  StatusApprovalMutasi,
} from "./entities/anggota-mutasi.entity";

import { CreateAnggotaMutasiDto } from "./dto/create-anggota-mutasi.dto";
import {
  Anggota,
  StatusAnggotaEnum,
} from "../anggota/entities/anggota.entity";
import { AnggotaService } from "../anggota/anggota.service";

@Injectable()
export class AnggotaMutasiService {
  constructor(
    @InjectRepository(AnggotaMutasi)
    private readonly mutasiRepo: Repository<AnggotaMutasi>,

    @InjectRepository(Anggota)
    private readonly anggotaRepo: Repository<Anggota>,
    private readonly anggotaService: AnggotaService,
  ) {}

  /* ================= MAP STATUS ================= */
  private mapStatusKeAnggota(
    status: StatusAnggotaMutasi
  ): StatusAnggotaEnum {
    switch (status) {
      case StatusAnggotaMutasi.AKTIF:
        return StatusAnggotaEnum.AKTIF;
      case StatusAnggotaMutasi.PASIF:
        return StatusAnggotaEnum.NONAKTIF;
      case StatusAnggotaMutasi.KELUAR:
        return StatusAnggotaEnum.NONAKTIF;
      default:
        throw new BadRequestException(
          "Status mutasi tidak valid"
        );
    }
  }

  /* ================= CREATE DRAFT ================= */
  async create(
    dto: CreateAnggotaMutasiDto,
    userId?: string
  ) {
    const anggota = await this.anggotaRepo.findOne({
      where: { id: dto.anggota_id },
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
    }

    if (
      dto.jenis_mutasi === "masuk" &&
      dto.status_sesudah !== "aktif"
    ) {
      throw new BadRequestException(
        "Mutasi MASUK harus berstatus AKTIF"
      );
    }

    if (
      dto.jenis_mutasi === "keluar" &&
      dto.status_sesudah !== "keluar"
    ) {
      throw new BadRequestException(
        "Mutasi KELUAR harus berstatus KELUAR"
      );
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
      sumber_mutasi: "manual",
    };

    return this.mutasiRepo.save(payload);
  }

  /* ================= SUBMIT ================= */
  async markAsPending(mutasiId: string) {
    await this.mutasiRepo.update(
      { id: mutasiId },
      { status_approval: StatusApprovalMutasi.PENDING }
    );
  }

  /* ================= BATALKAN DRAFT ================= */  
  async deleteDraft(id: string) {
    const draft = await this.mutasiRepo.findOne({
      where: {
        id,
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

/* ================= APPROVE ================= */
async approve(mutasiId: string) {
  const mutasi = await this.mutasiRepo.findOne({
    where: { id: mutasiId },
    relations: ["anggota"],
  });

  if (!mutasi || !mutasi.anggota) {
    throw new BadRequestException("Data mutasi tidak ditemukan");
  }

  // 1️⃣ Setujui mutasi
  await this.mutasiRepo.update(
    { id: mutasiId },
    { status_approval: StatusApprovalMutasi.APPROVED }
  );

  // 2️⃣ EKSEKUSI STATUS ANGGOTA (FIX, PASTI JALAN)
  await this.anggotaRepo.update(
    { id: mutasi.anggota.id },
    {
      status: this.mapStatusKeAnggota(mutasi.status_sesudah),
      tanggal_keluar: new Date(),
    }
  );
}


  /* ================= REJECT ================= */
  async reject(mutasiId: string) {
    const mutasi = await this.mutasiRepo.findOne({
      where: { id: mutasiId },
    });

    if (!mutasi) {
      throw new BadRequestException(
        "Data mutasi tidak ditemukan"
      );
    }

    await this.mutasiRepo.update(
      { id: mutasiId },
      { status_approval: StatusApprovalMutasi.REJECTED }
    );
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
        COALESCE(ap.status, m.status_approval) AS status, -- ✅ SUMBER BENAR
        COALESCE(m.estimasi_dampak_shu, 0) AS dampak_shu,
        COALESCE(u.nama, 'Sistem') AS dibuat_oleh
      FROM koperasi.anggota_mutasi m
      JOIN koperasi.anggota a ON a.id = m.anggota_id
      LEFT JOIN companies.approvals ap
        ON ap.entity_id = m.id
      AND ap.entity_type = 'anggota_mutasi'
      LEFT JOIN core.users u ON u.id = m.created_by
      WHERE a.company_id = $1
      ORDER BY m.created_at DESC
    `, [companyId]);
  }

  /* ================= CHECK DRAFT ================= */
  async checkDraft(anggotaId: string) {
    if (!anggotaId || anggotaId === "null") {
      return { hasDraft: false, draftId: null, status: null, message: null };
    }    
    const active = await this.mutasiRepo.findOne({
      where: {
        anggota_id: anggotaId,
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
  async findOne(id: string) {
    const data = await this.mutasiRepo.findOne({
      where: { id },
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
  async findByAnggota(anggotaId: string) {
    return this.mutasiRepo.find({
      where: { anggota_id: anggotaId },
      order: { created_at: "DESC" },
    });
  }

}
