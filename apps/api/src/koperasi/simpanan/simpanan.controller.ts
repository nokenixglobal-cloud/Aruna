//===============================================================
// D:\aruna\apps\api\src\koperasi\simpanan\simpanan.controller.ts
//===============================================================

import { Controller, Post, Body, Req, Get, Param } from "@nestjs/common";
import { SimpananService } from "./simpanan.service";
import { CreateSimpananDto } from "./dto/create-simpanan.dto";
import { JenisSimpananEnum } from "./dto/create-simpanan.dto";

@Controller("koperasi/simpanan")
export class SimpananController {
  constructor(private readonly service: SimpananService) {}

  // ===============================
  // CREATE SIMPANAN
  // ===============================
  @Post()
  create(@Body() dto: CreateSimpananDto, @Req() req: any) {
    return this.service.create(
      req.user.company_id,
      dto,
      req.user.id,
    );

  }

  // ===============================
  // CREATE SIMPANAN POKOK
  // ===============================
  @Post("pokok")
  createPokok(@Body() dto: any, @Req() req: any) {
    return this.service.create(
      req.user.company_id,
      {
        anggota_id: dto.anggota_id,
        jenis_simpanan: JenisSimpananEnum.POKOK,
        debit: dto.nominal,
        kredit: 0,
        tanggal: dto.tanggal,
        periode_bulan: dto.periode_bulan,
        cash_account_id: dto.akun_kas_id,
      },
      req.user.id,
    );
  }

  // ===============================
  // CREATE SIMPANAN WAJIB
  // ===============================
  @Post("wajib")
  createWajib(@Body() dto: any, @Req() req: any) {
    console.log("PERIODE_BULAN MASUK:", dto.periode_bulan);
    return this.service.create(
      req.user.company_id,
      {
        anggota_id: dto.anggota_id,
        jenis_simpanan: JenisSimpananEnum.WAJIB,
        debit: dto.debit,
        kredit: 0,
        tanggal: dto.tanggal,
        periode_bulan: dto.periode_bulan, // ✅ WAJIB
        cash_account_id: dto.cash_account_id,
      },
      req.user.id,
    );
  }

  // ===============================
  // TOTAL SIMPANAN ANGGOTA (BY SESSION)
  // ===============================
  @Get("me/total")
  getTotalSimpananMe(@Req() req: any) {
    const anggotaId = req.user?.anggota_id;
    return this.service.getTotalSimpanan(anggotaId);
  }

  // ===============================
  // RIWAYAT SIMPANAN ANGGOTA
  // ===============================
  @Get("anggota/:id")
  findByAnggota(@Param("id") id: string) {
    return this.service.findByAnggota(id);
  }

  // ===============================
  // LEDGER BUKU SIMPANAN (DENGAN SALDO)
  // ===============================
  @Get("anggota/:id/ledger")
  getLedger(@Param("id") id: string) {
    return this.service.getLedgerByAnggota(id);
  }

  // ===============================
  // SIMPANAN POKOK
  // ===============================
  @Get("pokok")
  findPokok(@Req() req: any) {
    return this.service.findPokok(req.user.company_id);
  }

  @Get("pokok/summary")
  getSummaryPokok(@Req() req: any) {
    return this.service.getSummaryPokok(req.user.company_id);
  }

  // ===============================
  // LIST SIMPANAN WAJIB
  // ===============================
  @Get("wajib")
  findWajib(@Req() req: any) {
    const companyId = req.user.company_id;
    return this.service.findWajib(companyId);
  }

  // ===============================
  // SUMMARY SIMPANAN WAJIB
  // ===============================
  @Get("wajib/summary")
  getSummaryWajib(@Req() req: any) {
    const companyId = req.user.company_id;
    return this.service.getSummaryWajib(companyId);
  }

  // ===============================
  // RIWAYAT SIMPANAN WAJIB PER ANGGOTA
  // ===============================
  @Get("wajib/riwayat/:anggotaId")
  getRiwayatWajib(
    @Param("anggotaId") anggotaId: string,
  ) {
    return this.service.getRiwayatWajibByAnggota(anggotaId);
  }

  // ===============================
  // SIMPANAN SUKARELA
  // ===============================
  @Get("sukarela")
  findSukarela(@Req() req: any) {
    return this.service.findSukarela(req.user.company_id);
  }
  
  // ===============================  
  // SUMMARY SIMPANAN WAJIB  
  // ===============================  
  @Get("sukarela/summary")
  getSummarySukarela(@Req() req: any) {
    return this.service.getSummarySukarela(req.user.company_id);
  }

  // ===============================
  // SALDO PER JENIS (UNTUK CARD RINGKASAN)
  // ===============================
  @Get("anggota/:id/saldo")
  async getSaldo(@Param("id") id: string) {
    const saldo = await this.service.getSaldoPerJenis(id);
    const total = await this.service.getTotalSimpanan(id);

    return {
      saldo_pokok: saldo.pokok,
      saldo_wajib: saldo.wajib,
      saldo_sukarela: saldo.sukarela,
      saldo_berjangka: saldo.berjangka,
      total_simpanan: total,
    };
  }

  // ===============================
  // RIWAYAT SINGKAT SIMPANAN SUKARELA
  // ===============================
  @Get("sukarela/riwayat/:anggotaId")
  getRiwayatSukarelaSingkat(
    @Param("anggotaId") anggotaId: string,
  ) {
    return this.service.getRiwayatSukarelaSingkat(anggotaId);
  }

  // ===============================
  // SUMMARY SIMPANAN
  // ===============================
  @Get("summary")
  getSummary(@Req() req: any) {
    const companyId = req.user.company_id;
    return this.service.getSummary(companyId);
  }
}