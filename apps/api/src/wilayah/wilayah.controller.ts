//====================================================
// D:\aruna\apps\api\src\wilayah\wilayah.controller.ts
//====================================================

import { Controller, Get, Query } from "@nestjs/common";
import { WilayahService } from "./wilayah.service";

@Controller("wilayah")
export class WilayahController {
  constructor(private readonly wilayahService: WilayahService) {}

  // ================= PROVINSI =================
  @Get("provinsi")
  getProvinsi() {
    return this.wilayahService.getProvinsi();
  }

  // ================= KABUPATEN =================
  @Get("kabupaten")
  getKabupaten(@Query("provinsi_id") provinsi_id: string) {
    if (!provinsi_id) return [];
    return this.wilayahService.getKabupatenByProvinsi(provinsi_id);
  }

  // ================= KECAMATAN =================
  @Get("kecamatan")
  getKecamatan(@Query("kabupaten_id") kabupaten_id: string) {
    if (!kabupaten_id) return [];
    return this.wilayahService.getKecamatanByKabupaten(kabupaten_id);
  }

  // ================= DESA =================
  @Get("desa")
  getDesa(@Query("kecamatan_id") kecamatan_id: string) {
    if (!kecamatan_id) return [];
    return this.wilayahService.getDesaByKecamatan(kecamatan_id);
  }
}
