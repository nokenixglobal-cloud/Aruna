//=================================================
// apps/api/src/wilayah/wilayah.service.ts
//=================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  Repository,
  ILike,
} from "typeorm";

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

  // =====================================================
  // PROVINSI
  // =====================================================

  getProvinsi() {
    return this.provinsiRepo.find({
      order: {
        name: "ASC",
      },
    });
  }

  // =====================================================
  // KABUPATEN / KOTA
  //
  // Bisa digunakan:
  //
  // 1. Berdasarkan provinsi
  //    /wilayah/kabupaten?provinsi_id=xxx
  //
  // 2. Global + pencarian
  //    /wilayah/kabupaten?search=bandung
  //
  // 3. Semua kabupaten/kota
  //    /wilayah/kabupaten
  // =====================================================

  getKabupaten(
    provinsi_id?: string,
    search?: string,
  ) {
    const where: any = {};

    if (provinsi_id?.trim()) {
      where.provinsi_id =
        provinsi_id.trim();
    }

    if (search?.trim()) {
      where.name = ILike(
        `%${search.trim()}%`,
      );
    }

    return this.kabupatenRepo.find({
      where,
      order: {
        name: "ASC",
      },
      // A selected province has a manageable, complete list; without a
      // province, keep the global search response capped.
      take: provinsi_id?.trim() ? undefined : 20,
    });
  }

  // =====================================================
  // KABUPATEN BERDASARKAN PROVINSI
  //
  // Dipertahankan agar endpoint / fitur lama
  // tetap kompatibel.
  // =====================================================

  getKabupatenByProvinsi(
    provinsi_id: string,
  ) {
    return this.kabupatenRepo.find({
      where: {
        provinsi_id,
      },
      order: {
        name: "ASC",
      },
    });
  }

  // =====================================================
  // KECAMATAN
  // =====================================================

  getKecamatanByKabupaten(
    kabupaten_id: string,
  ) {
    return this.kecamatanRepo.find({
      where: {
        kabupaten_id,
      },
      order: {
        name: "ASC",
      },
    });
  }

  // =====================================================
  // DESA
  // =====================================================

  getDesaByKecamatan(
    kecamatan_id: string,
  ) {
    return this.desaRepo.find({
      where: {
        kecamatan_id,
      },
      order: {
        name: "ASC",
      },
    });
  }
}
