//===================================================
// apps\api\src\koperasi\shu-perhitungan\shu.controller.ts
//===================================================

import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  Req,
} from "@nestjs/common";

import { ShuService } from "./shu.service";
import { GenerateShuDto } from "./dto/generate-shu.dto";
import { LockShuDto } from "./dto/lock-shu.dto";

@Controller("koperasi/shu")
export class ShuController {
  constructor(private readonly shuService: ShuService) {}

  /**
   * Generate SHU (draft)
   * Membuat perhitungan SHU terbaru berdasarkan data saat ini
   */
  @Post("generate")
  generate(@Body() dto: GenerateShuDto) {
    return this.shuService.generate(
      dto.shu_pengaturan_id,
      dto.total_shu,
      "SYSTEM" // nanti ganti dari auth user
    );
  }

  @Get("riwayat")
  findRiwayat() {
    return this.shuService.findRiwayat();
  }
  /**
   * Ambil hasil perhitungan SHU per anggota
   */
  @Get("anggota/:shu_perhitungan_id")
  getShuAnggota(
    @Param("shu_perhitungan_id") shuPerhitunganId: string
  ) {
    return this.shuService.findShuAnggota(shuPerhitunganId);
  }

  /**
   * Kunci SHU
   * Setelah dikunci, data tidak bisa diubah
   */
  @Post("lock")
  lock(@Body() dto: LockShuDto, @Req() req) {
    return this.shuService.lock(
      dto.shu_perhitungan_id,
      req.user.id // ← UUID user login (BENAR)
    );
  }

  /**
   * Ambil perhitungan SHU aktif / terakhir
   */
  @Get("active")
  getActive() {
    return this.shuService.findActive();
  }
}
