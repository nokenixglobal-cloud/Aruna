//==================================================================
// D:\aruna\apps\api\src\settings\system\services\periode.service.ts
//==================================================================

import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AccountingPeriod } from "../entities/accounting-period.entity";

@Injectable()
export class PeriodeService {
  constructor(
    @InjectRepository(AccountingPeriod)
    private readonly repo: Repository<AccountingPeriod>,
  ) {}

  // ================= LIST =================
  async findAll(companyId: string) {
    if (!companyId) {
      throw new BadRequestException("Company ID wajib ada");
    }

    return this.repo.find({
      where: { company_id: companyId },
      order: { year: "ASC", month: "ASC" },
    });
  }

  // ================= GENERATE YEAR (FINAL – SYNC PREPARED) =================
  async generateYear(companyId: string) {
    if (!companyId) {
      throw new BadRequestException("Company ID wajib ada");
    }

    // ❌ Tidak boleh ada periode OPEN
    const open = await this.repo.findOne({
      where: { company_id: companyId, status: "open" },
    });
    if (open) {
      throw new BadRequestException(
        "Masih ada periode OPEN. Tutup terlebih dahulu sebelum generate tahun anggaran baru.",
      );
    }

    // 🔎 Ambil periode terakhir (jika ada)
    const lastPeriod = await this.repo.findOne({
      where: { company_id: companyId },
      order: { year: "DESC", month: "DESC" },
    });

    const now = new Date();
    let targetYear: number;
    let startMonth: number;

    // ==========================================================
    // KONDISI A — BELUM PERNAH ADA PERIODE
    // ==========================================================
    if (!lastPeriod) {
      targetYear = now.getFullYear();
      startMonth = now.getMonth() + 1; // bulan berjalan
    } else {
      // ==========================================================
      // KONDISI B — SUDAH ADA PERIODE
      // Wajib Desember tahun terakhir CLOSED
      // ==========================================================
      if (lastPeriod.month !== 12 || lastPeriod.status !== "closed") {
        throw new BadRequestException(
          "Periode Desember tahun berjalan harus ditutup sebelum generate tahun anggaran baru.",
        );
      }

      targetYear = lastPeriod.year + 1;
      startMonth = 1; // Januari
    }

    // ❌ Cegah generate ganda untuk tahun target
    const existsTargetYear = await this.repo.findOne({
      where: { company_id: companyId, year: targetYear },
    });
    if (existsTargetYear) {
      throw new BadRequestException(
        `Periode tahun ${targetYear} sudah pernah dibuat.`,
      );
    }

    // ==========================================================
    // GENERATE PERIODE
    // open      → hanya bulan berjalan
    // prepared  → bulan depan (boleh buat anggaran)
    // ==========================================================
    const created: AccountingPeriod[] = [];

    for (let m = startMonth; m <= 12; m++) {
      const period = this.repo.create({
        company_id: companyId,
        year: targetYear,
        month: m,
        status: m === startMonth ? "open" : "prepared",
      });

      created.push(await this.repo.save(period));
    }

    return {
      year: targetYear,
      openMonth: startMonth,
      created,
    };
  }

  // ================= CLOSE PERIOD =================
  async close(id: string, companyId: string, note?: string) {
    if (!companyId) {
      throw new BadRequestException("Company ID wajib ada");
    }

    const period = await this.repo.findOne({
      where: { id, company_id: companyId },
    });
    if (!period) {
      throw new NotFoundException("Periode tidak ditemukan");
    }
    if (period.status === "closed") {
      throw new BadRequestException("Periode sudah ditutup");
    }

    // tutup periode aktif
    period.status = "closed";
    period.closed_at = new Date();
    period.note = note ?? null;
    await this.repo.save(period);

    // buka bulan berikutnya (jika ada)
    const next = await this.repo.findOne({
      where: {
        company_id: companyId,
        year: period.year,
        month: period.month + 1,
      },
    });

    if (next) {
      next.status = "open";
      await this.repo.save(next);
    }

    return {
      closed: period,
      opened: next ?? null,
    };
  }
}
