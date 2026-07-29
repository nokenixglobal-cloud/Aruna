//========================================================================================
// D:\aruna\apps\api\src\koperasi\simpanan-berjangka\simpanan-berjangka.service.ts
//========================================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { SimpananBerjangka } from "./entities/simpanan-berjangka.entity";
import { Anggota } from "../anggota/entities/anggota.entity";
import { CreateSimpananBerjangkaDto } from "./dto/create-simpanan-berjangka.dto";
import { UpdateSimpananBerjangkaDto } from "./dto/update-simpanan-berjangka.dto";

@Injectable()
export class SimpananBerjangkaService {
  constructor(
    @InjectRepository(SimpananBerjangka)
    private readonly repo: Repository<SimpananBerjangka>,
  ) {}

  /* =========================
  * CREATE
  * ========================= */
  async create(dto: CreateSimpananBerjangkaDto, companyId: string) {

    const saved = await this.repo.save(
      this.repo.create({
        ...dto,
        company_id: companyId,
      })
    );

    // ===============================
    // POSTING KE CASH LEDGER
    // ===============================
    await this.repo.manager.query(
    `
    INSERT INTO finance.cash_ledger
    (
      company_id,
      account_id,
      posting_date,
      source_type,
      source_reference,
      description,
      amount_in,
      amount_out,
      dc_flag
    )
    VALUES
    (
      $1,$2,$3,'SIMPANAN_BERJANGKA',$4,$5,$6,0,'D'
    )
    `,
    [
      companyId,
      dto.akun_kas_id,
      dto.tanggal_mulai,
      saved.id,
      'Setoran Simpanan Berjangka',
      dto.nominal
    ]
    );

    return saved;
  }

  /* =========================
   * LIST (UNTUK TABEL)
   * ========================= */
  async findAll(companyId: string) {
    return this.repo
      .createQueryBuilder("s")
      .innerJoin(Anggota, "a", "a.id = s.anggota_id")
      .select([
        "s.id AS id",
        "a.nomor_anggota AS nomor",
        "a.nama AS nama",
        "s.tenor_bulan AS tenor_bulan",
        "s.nominal AS setoran",
        "s.tanggal_mulai AS mulai",
        "s.tanggal_jatuh_tempo AS jatuh_tempo",
        "s.status AS status",
      ])
      .where("s.company_id = :companyId", { companyId })
      .orderBy("s.created_at", "DESC")
      .getRawMany();
  }

  /* =========================
   * DETAIL
   * ========================= */
  findOne(id: string, companyId: string) {
    return this.repo.findOne({
      where: { id, company_id: companyId },
    });
  }

  /* =========================
   * UPDATE
   * ========================= */
  update(
    id: string,
    dto: UpdateSimpananBerjangkaDto,
    companyId: string,
  ) {
    return this.repo.update(
      { id, company_id: companyId },
      dto,
    );
  }

  /* =========================
   * DELETE
   * ========================= */
  remove(id: string, companyId: string) {
    return this.repo.delete({ id, company_id: companyId });
  }

  /* =========================
   * SUMMARY (CARD)
   * ========================= */
  async getSummary(companyId: string) {
    const result = await this.repo
      .createQueryBuilder("s")
      .select([
        "COUNT(DISTINCT s.anggota_id) AS peserta",
        "COALESCE(SUM(s.nominal), 0) AS total_dana",
        "SUM(CASE WHEN s.status = 'aktif' THEN 1 ELSE 0 END) AS aktif",
        "SUM(CASE WHEN s.status = 'selesai' THEN 1 ELSE 0 END) AS selesai",
      ])
      .where("s.company_id = :companyId", { companyId })
      .getRawOne();

    return {
      peserta: Number(result?.peserta || 0),
      total_dana: Number(result?.total_dana || 0),
      aktif: Number(result?.aktif || 0),
      selesai: Number(result?.selesai || 0),
    };
  }
}
