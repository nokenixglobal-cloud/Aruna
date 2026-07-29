//============================================================
// D:\aruna\apps\api\src\koperasi\simpanan\simpanan.service.ts
//============================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { SimpananAnggota } from "./entities/simpanan-anggota.entity";
import { CreateSimpananDto } from "./dto/create-simpanan.dto";
import { Anggota } from "../anggota/entities/anggota.entity";
import { EquityTransactionsService } from "../../company/accounting/equity-transactions/equity-transactions.service";
import { StatusAnggotaEnum } from "../anggota/entities/anggota.entity";
import { JenisSimpananEnum } from "./dto/create-simpanan.dto";
import dayjs from "dayjs";

@Injectable()
export class SimpananService {
  constructor(
    @InjectRepository(SimpananAnggota)
    private readonly repo: Repository<SimpananAnggota>,
    private readonly equityTransactionsService: EquityTransactionsService,
  ) {}

  // ===============================
  // CREATE SIMPANAN
  // ===============================
  async create(
    companyId: string,
    dto: CreateSimpananDto,
    userId: string,
  ) {
    if (!dto.debit && !dto.kredit) {
      throw new BadRequestException("Debit atau kredit harus diisi");
    }

    // 🚫 CEK SIMPANAN POKOK HANYA BOLEH 1x
    if (dto.jenis_simpanan === "pokok") {
      const existing = await this.repo.findOne({
        where: {
          anggota_id: dto.anggota_id,
          jenis_simpanan: "pokok",
        },
      });

      if (existing) {
        throw new BadRequestException(
          "Simpanan pokok hanya boleh disetor satu kali"
        );
      }
    }

    // 1️⃣ AMBIL PERIODE AKUNTANSI YANG OPEN
    const [period] = await this.repo.query(`
      SELECT id
      FROM settings.accounting_periods
      WHERE company_id = $1
        AND status = 'open'
      LIMIT 1
    `, [companyId]);

    if (!period) {
      throw new BadRequestException("Periode akuntansi belum dibuka");
    }


// ===============================
// 2️⃣ SIMPAN SIMPANAN ANGGOTA
// ===============================
const entity = this.repo.create({
  anggota_id: dto.anggota_id,
  jenis_simpanan: dto.jenis_simpanan,
  debit: dto.debit || 0,
  kredit: dto.kredit || 0,
  tanggal: dto.tanggal ? new Date(dto.tanggal) : new Date(),
  periode_bulan: dto.periode_bulan,
  accounting_period_id: period.id,
  reference_type: dto.reference_type || "MANUAL_INPUT",
  reference_id: dto.reference_id ?? undefined,
  created_by: userId,
});

let saved;
try {
  saved = await this.repo.save(entity);

  // =========== POSTING CASH LEDGER ====================// 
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
    $1,$2,$3,'KOPERASI_SIMPANAN',$4,$5,$6,0,'D'
  )
  `,
  [
    companyId,
    dto.cash_account_id,
    saved.tanggal,
    saved.id,
    'Setoran Simpanan Anggota',
    dto.debit
  ]
  );

  // ===============================

} catch (e: any) {
  if (e.code === "23505") {
    throw new BadRequestException(
      "Simpanan wajib untuk periode ini sudah ada"
    );
  }
  throw e;
}

  // ===============================
  // 3️⃣ CATAT EKUITAS (NON-BLOCKING)
  // ===============================
  let equityWarning = false;
  
  // ===============================
  // AUTO AKTIVASI ANGGOTA
  // ===============================
  if (dto.jenis_simpanan === "pokok" || dto.jenis_simpanan === "wajib") {
    const rows = await this.repo
      .createQueryBuilder("s")
      .select("s.jenis_simpanan", "jenis")
      .addSelect("SUM(s.debit - s.kredit)", "total")
      .where("s.anggota_id = :anggotaId", { anggotaId: dto.anggota_id })
      .andWhere("s.jenis_simpanan IN ('pokok','wajib')")
      .groupBy("s.jenis_simpanan")
      .getRawMany();

    const hasPokok = rows.some(
      (r) => r.jenis === "pokok" && Number(r.total) > 0
    );
    const hasWajib = rows.some(
      (r) => r.jenis === "wajib" && Number(r.total) > 0
    );

    if (hasPokok && hasWajib) {
      await this.repo.manager.update(
        Anggota,
        { id: dto.anggota_id },
        {
          status: StatusAnggotaEnum.AKTIF,
          hak_shu: true,
        }
      );
    }
  }

  if (
    dto.jenis_simpanan === JenisSimpananEnum.POKOK ||
    dto.jenis_simpanan === JenisSimpananEnum.WAJIB
  ) {
    try {
      await this.equityTransactionsService.createFromKoperasi(
        companyId,
        userId,
        {
          account_id: dto.cash_account_id,
          amount: dto.debit,
          source_type:
            dto.jenis_simpanan === JenisSimpananEnum.POKOK
              ? "IURAN_POKOK"
              : "IURAN_WAJIB",
          transaction_date: saved.tanggal.toISOString().slice(0, 10),
          party_id: dto.anggota_id,
          accounting_period_id: period.id,
          description: "Setoran Simpanan Koperasi",
        },
      );
    } catch (e) {
      equityWarning = true;
      console.error("EQUITY TRANSACTION FAILED:", e);
    }
  }

  // ===============================
  // 4️⃣ RESPONSE RAMAH USER
  // ===============================
  return {
    success: true,
    status: equityWarning ? "WARNING" : "SUCCESS",
    message: equityWarning
      ? `Simpanan wajib bulan ${dto.periode_bulan} berhasil disimpan, namun pencatatan keuangan perlu dicek`
      : `Simpanan wajib bulan ${dto.periode_bulan} berhasil disimpan`,
    data: {
      id: saved.id,
      anggota_id: saved.anggota_id,
      jenis_simpanan: saved.jenis_simpanan,
      periode_bulan: saved.periode_bulan,
      nominal: saved.debit,
      tanggal: saved.tanggal,
    },
  };

  }

  // ===============================
  // RIWAYAT SIMPANAN PER ANGGOTA
  // ===============================
  async findByAnggota(anggotaId: string) {
    return this.repo.find({
      where: { anggota_id: anggotaId },
      order: { created_at: "DESC" },
    });
  }


  // ===============================
  // LIST SIMPANAN POKOK
  // ===============================
  async findPokok(companyId: string) {
    return this.repo
      .createQueryBuilder("s")
      .innerJoin(Anggota, "a", "a.id = s.anggota_id")
      .select([
        "a.nomor_anggota AS id",
        "a.nama AS nama",
        "s.debit AS nominal",
        "s.tanggal AS tanggal",
      ])
      .where("s.jenis_simpanan = :jenis", { jenis: "pokok" })
      .andWhere("a.company_id = :companyId", { companyId })
      .orderBy("s.tanggal", "DESC")
      .getRawMany();
  }

  // ===============================
  // SUMMARY SIMPANAN POKOK
  // ===============================
  async getSummaryPokok(companyId: string) {
    const row = await this.repo
      .createQueryBuilder("s")
      .innerJoin(Anggota, "a", "a.id = s.anggota_id")
      .select("COUNT(DISTINCT a.id)", "jumlah_anggota")
      .addSelect("COALESCE(SUM(s.debit),0)", "total_pokok")
      .where("s.jenis_simpanan = :jenis", { jenis: "pokok" })
      .andWhere("a.company_id = :companyId", { companyId })
      .getRawOne();

    return {
      jumlah_anggota: Number(row?.jumlah_anggota || 0),
      total_pokok: Number(row?.total_pokok || 0),
    };
  }

  // ===============================
  // LIST SIMPANAN WAJIB
  // ===============================
  async findWajib(companyId: string) {
    const rows = await this.repo
      .createQueryBuilder("s")
      .innerJoin(Anggota, "a", "a.id = s.anggota_id")
      .select([
        "a.id AS anggota_id",
        "a.nomor_anggota AS nomor_anggota",
        "s.periode_bulan AS periode_bulan",
        "a.nama AS nama",
        "s.debit AS nominal",
        "s.tanggal AS tanggal",
      ])
      .where("s.jenis_simpanan = :jenis", { jenis: "wajib" })
      .andWhere("a.company_id = :companyId", { companyId })
      .orderBy("s.tanggal", "DESC")
      .getRawMany();

    return rows.map((r) => {
      const tanggal = r.tanggal ? new Date(r.tanggal) : null;

      return {
        id: r.nomor_anggota,
        anggota_id: r.anggota_id,
        nama: r.nama,

        bulan: r.periode_bulan
          ? dayjs(r.periode_bulan + "-01").format("MMMM YYYY")
          : "-",

        nominal: Number(r.nominal) || 0,
        tanggal: tanggal ? tanggal.toLocaleDateString("id-ID") : null,
        status: r.nominal > 0 ? "Lunas" : "Menunggak",
      };
    });
  }

  // ===============================
  // RIWAYAT SIMPANAN WAJIB (PER ANGGOTA)
  // ===============================
  async getRiwayatWajibByAnggota(anggotaId: string) {
    const rows = await this.repo
      .createQueryBuilder("s")
      .select([
        "s.periode_bulan AS periode",
        "COALESCE(SUM(s.debit - s.kredit),0) AS nominal",
      ])
      .where("s.anggota_id = :anggotaId", { anggotaId })
      .andWhere("s.jenis_simpanan = :jenis", { jenis: "wajib" })
      .groupBy("s.periode_bulan")
      .orderBy("periode", "DESC")
      .getRawMany();

    return rows.map((r) => ({
      periode: dayjs(r.periode).format("YYYY-MM"),
      status: Number(r.nominal) > 0 ? "LUNAS" : "TUNGGAK",
      nominal: Number(r.nominal) || 0,
    }));
  }

  // ===============================
  // LIST SIMPANAN SUKARELA
  // ===============================
  async findSukarela(companyId: string) {
    return this.repo
      .createQueryBuilder("s")
      .innerJoin(Anggota, "a", "a.id = s.anggota_id")
      .select([
        "a.nomor_anggota AS id",
        "a.nama AS nama",
        "s.debit AS nominal",
        "s.tanggal AS tanggal",
      ])
      .where("s.jenis_simpanan = :jenis", { jenis: "sukarela" })
      .andWhere("a.company_id = :companyId", { companyId })
      .orderBy("s.tanggal", "DESC")
      .getRawMany();
  }
  
  // ===============================
  // RIWAYAT SINGKAT SIMPANAN SUKARELA
  // ===============================
  async getRiwayatSukarelaSingkat(anggotaId: string, limit = 5) {
    return this.repo.find({
      where: {
        anggota_id: anggotaId,
        jenis_simpanan: "sukarela",
      },
      order: { tanggal: "DESC" },
      take: limit,
    });
  }


  // ===============================
  // SUMMARY SIMPANAN SUKARELA
  // ===============================  
  async getSummarySukarela(companyId: string) {
    const startOfMonth = dayjs().startOf("month").toDate();
    const endOfMonth = dayjs().endOf("month").toDate();

    const row = await this.repo
      .createQueryBuilder("s")
      .innerJoin(Anggota, "a", "a.id = s.anggota_id")
      .select("COUNT(s.id)", "jumlah_transaksi")
      .addSelect("COALESCE(SUM(s.debit),0)", "total_bulan_ini")
      .where("s.jenis_simpanan = :jenis", { jenis: "sukarela" })
      .andWhere("a.company_id = :companyId", { companyId })
      .andWhere("s.tanggal BETWEEN :start AND :end", {
        start: startOfMonth,
        end: endOfMonth,
      })
      .getRawOne();

    const jumlah = Number(row?.jumlah_transaksi || 0);
    const total = Number(row?.total_bulan_ini || 0);

    return {
      jumlah_anggota: 0, // (biarkan kalau sudah ada sebelumnya)
      total_sukarela: total, // existing
      transaksi_bulan_ini: jumlah,
      rata_rata_setoran: jumlah > 0 ? Math.round(total / jumlah) : 0,
    };
  }

  // ===============================
  // SALDO PER JENIS
  // ===============================
  async getSaldoPerJenis(anggotaId: string) {
    const rows = await this.repo
      .createQueryBuilder("s")
      .select("s.jenis_simpanan", "jenis")
      .addSelect(
        "COALESCE(SUM(s.debit),0) - COALESCE(SUM(s.kredit),0)",
        "saldo",
      )
      .where("s.anggota_id = :anggotaId", { anggotaId })
      .groupBy("s.jenis_simpanan")
      .getRawMany();

    const saldo: Record<string, number> = {
      pokok: 0,
      wajib: 0,
      sukarela: 0,
      berjangka: 0,
    };

    rows.forEach((r) => {
      saldo[r.jenis] = Number(r.saldo);
    });

    return saldo;
  }

  // ===============================
  // SUMMARY SIMPANAN WAJIB
  // ===============================
  async getSummaryWajib(companyId: string) {
    const row = await this.repo
      .createQueryBuilder("s")
      .innerJoin(Anggota, "a", "a.id = s.anggota_id")
      .select([
        "COUNT(DISTINCT a.id) AS anggota_aktif",
        "COALESCE(SUM(s.debit - s.kredit),0) AS total_setoran",
      ])
      .where("s.jenis_simpanan = :jenis", { jenis: "wajib" })
      .andWhere("a.company_id = :companyId", { companyId })
      .getRawOne();

    return {
      anggota_aktif: Number(row?.anggota_aktif || 0),
      total_setoran: Number(row?.total_setoran || 0),
      bulan: new Date().toLocaleString("id-ID", {
        month: "long",
        year: "numeric",
      }),
    };
  }

  // ===============================
  // TOTAL SIMPANAN
  // ===============================
  async getTotalSimpanan(anggotaId: string) {
    const result = await this.repo
      .createQueryBuilder("s")
      .select(
        "COALESCE(SUM(s.debit),0) - COALESCE(SUM(s.kredit),0)",
        "total",
      )
      .where("s.anggota_id = :anggotaId", { anggotaId })
      .getRawOne();

    return Number(result?.total) || 0;
  }


  // ===============================
  // SUMMARY SIMPANAN (DASHBOARD)
  // ===============================
  async getSummary(companyId: string) {
    const rows = await this.repo
      .createQueryBuilder("s")
      .innerJoin(Anggota, "a", "a.id = s.anggota_id")
      .select("s.jenis_simpanan", "jenis")
      .addSelect(
        "COALESCE(SUM(s.debit),0) - COALESCE(SUM(s.kredit),0)",
        "total"
      )
      .where("a.company_id = :companyId", { companyId })
      .groupBy("s.jenis_simpanan")
      .getRawMany();

    const summary = {
      total_pokok: 0,
      total_wajib: 0,
      total_sukarela: 0,
      total_berjangka: 0,
    };

    rows.forEach((r) => {
      if (r.jenis === "pokok") summary.total_pokok = Number(r.total);
      if (r.jenis === "wajib") summary.total_wajib = Number(r.total);
      if (r.jenis === "sukarela") summary.total_sukarela = Number(r.total);
      if (r.jenis === "berjangka") summary.total_berjangka = Number(r.total);
    });

    return summary;
  }

  async getLedgerByAnggota(anggotaId: string) {
    const rows = await this.repo.find({
      where: { anggota_id: anggotaId },
      order: { tanggal: "ASC", created_at: "ASC" },
    });

    let saldo = 0;

    return rows.map((r) => {
      saldo += (r.debit || 0) - (r.kredit || 0);

      return {
        id: r.id,
        tanggal: r.tanggal,
        jenis_simpanan: r.jenis_simpanan,
        debit: r.debit,
        kredit: r.kredit,
        saldo, // ✅ saldo dikirim dari BE
        periode_bulan: r.periode_bulan,
      };
    });
  }
}