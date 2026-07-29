//=================================================
// D:\aruna\apps\api\src\wilayah\wilayah.service.ts
//=================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Provinsi } from "./entities/provinsi.entity";
import { Kabupaten } from "./entities/kabupaten.entity";
import { Kecamatan } from "./entities/kecamatan.entity";
import { Desa } from "./entities/desa.entity";

@Injectable()
export class WilayahService {
  constructor(
    @InjectRepository(Provinsi)
    private readonly provinsiRepo: Repository<Provinsi>,

    @InjectRepository(Kabupaten)
    private readonly kabupatenRepo: Repository<Kabupaten>,

    @InjectRepository(Kecamatan)
    private readonly kecamatanRepo: Repository<Kecamatan>,

    @InjectRepository(Desa)
    private readonly desaRepo: Repository<Desa>,
  ) {}

  // ================= PROVINSI =================
  getProvinsi() {
    return this.provinsiRepo.find({
      order: { name: "ASC" },
    });
  }

  // ================= KABUPATEN =================
  getKabupatenByProvinsi(provinsi_id: string) {
    return this.kabupatenRepo.find({
      where: { provinsi_id },
      order: { name: "ASC" },
    });
  }

  // ================= KECAMATAN =================
  getKecamatanByKabupaten(kabupaten_id: string) {
    return this.kecamatanRepo.find({
      where: { kabupaten_id },
      order: { name: "ASC" },
    });
  }

  // ================= DESA =================
  getDesaByKecamatan(kecamatan_id: string) {
    return this.desaRepo.find({
      where: { kecamatan_id },
      order: { name: "ASC" },
    });
  }
}
