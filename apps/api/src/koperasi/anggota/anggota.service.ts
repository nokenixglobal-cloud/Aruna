//==========================================================
// D:\aruna\apps\api\src\koperasi\anggota\anggota.service.ts
//==========================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { validate as isUUID } from "uuid";

import {
  Anggota,
  JenisKeanggotaanEnum,
  StatusAnggotaEnum,
} from "./entities/anggota.entity";
import { CreateAnggotaDto } from "./dto/create-anggota.dto";
import { SimpananAnggota } from "../simpanan/entities/simpanan-anggota.entity";
import { WilayahService } from "../../wilayah/wilayah.service";
import { PengaturanAnggota } from "../pengaturan/entities/pengaturan-anggota.entity";
import { Customer } from "../../sales/customers/entities/customer.entity";

dayjs.extend(customParseFormat);

@Injectable()
export class AnggotaService {
  constructor(
    @InjectRepository(Anggota)
    private readonly anggotaRepo: Repository<Anggota>,

    @InjectRepository(SimpananAnggota)
    private readonly simpananRepo: Repository<SimpananAnggota>,

    @InjectRepository(Customer)
    private readonly customerRepo: Repository<Customer>,

    private readonly wilayahService: WilayahService,
    private readonly dataSource: DataSource,
  ) {}

  /* ================= UTIL ================= */

  private clean(val?: string) {
    return val?.trim() || undefined;
  }

  private parseDate(val?: string) {
    if (!val) return undefined;

    const parsed = dayjs(
      val,
      [
        "YYYY-MM-DD",
        "YYYY-MM-DDTHH:mm:ss.SSSZ",
        "DD/MM/YYYY",
        "DD-MM-YYYY",
        "DD MMMM YYYY",
      ],
      true
    );

    return parsed.isValid() ? parsed.toDate() : undefined;
  }

  private validateFilePath(val?: string) {
    if (!val || val.startsWith("blob:")) return undefined;
    return val;
  }

  /* ================= NOMOR ANGGOTA ================= */

  private async generateNomorAnggota(
    companyId: string,
    manager = this.anggotaRepo.manager
  ) {
    const cfg = await manager.findOne(PengaturanAnggota, {
      where: { company_id: companyId },
    });

    if (!cfg || !cfg.auto_generate_nomor) {
      throw new BadRequestException("Pengaturan nomor anggota belum tersedia");
    }

    const next = Number(cfg.nomor_terakhir || 0) + 1;
    const urutan = String(next).padStart(cfg.panjang_urutan, "0");

    const parts: string[] = [];
    if (cfg.prefix_nomor) parts.push(cfg.prefix_nomor);
    if (cfg.gunakan_tahun) parts.push(dayjs().format("YYYY"));
    if (cfg.pakai_bulan) parts.push(dayjs().format("MM"));
    parts.push(urutan);

    return {
      nomor: parts.join(cfg.separator || "/"),
      next,
      cfg,
    };
  }

  async previewNomor(companyId: string) {
    try {
      const { nomor } = await this.generateNomorAnggota(companyId);
      return { nomor };
    } catch {
      return { nomor: null };
    }
  }

  /* ================= QUERY ================= */

  async findAll(companyId: string, search?: string) {
    const qb = this.anggotaRepo
      .createQueryBuilder("a")
      .leftJoin(SimpananAnggota, "s", "s.anggota_id = a.id")
      .select([
        "a.id as id",
        "a.nomor_anggota as nomor_anggota",
        "a.nama as nama",
        "a.email as email",
        "a.no_hp as no_hp",
        "a.status as status",
      ])
      .addSelect(
        `COALESCE(SUM(CASE WHEN s.jenis_simpanan = 'pokok' THEN s.debit - s.kredit ELSE 0 END),0)`,
        "simpanan_pokok"
      )
      .addSelect(
        `COALESCE(SUM(CASE WHEN s.jenis_simpanan = 'wajib' THEN s.debit - s.kredit ELSE 0 END),0)`,
        "simpanan_wajib"
      )
      .addSelect(
        `COALESCE(SUM(CASE WHEN s.jenis_simpanan = 'sukarela' THEN s.debit - s.kredit ELSE 0 END),0)`,
        "simpanan_sukarela"
      )
      .addSelect(
        `COALESCE(SUM(CASE WHEN s.jenis_simpanan = 'berjangka' THEN s.debit - s.kredit ELSE 0 END),0)`,
        "simpanan_berjangka"
      )
      .addSelect(`COALESCE(SUM(s.debit - s.kredit),0)`, "total_simpanan")
      .where("a.company_id = :companyId", { companyId });

    if (search) {
      qb.andWhere(
        `(LOWER(a.nama) LIKE :search OR LOWER(a.email) LIKE :search OR a.no_hp LIKE :search OR a.nomor_anggota LIKE :search)`,
        { search: `%${search.toLowerCase()}%` }
      );
    }

    return qb
      .groupBy("a.id")
      .orderBy("a.created_at", "DESC")
      .limit(50)
      .getRawMany();
  }

  // ================= Anggota Belum Aktif =================

  async findAllBelumAktif(companyId: string, search?: string) {
    const qb = this.anggotaRepo
      .createQueryBuilder("a")
      .select([
        "a.id as id",
        "a.nama as name",
        "a.nomor_anggota as code",
        "a.nik as nik",
        "a.email as email",
        "a.no_hp as no_hp",
        "a.alamat as alamat",
        "a.foto as foto",
      ])
      .where("a.company_id = :companyId", { companyId })
      .andWhere("a.status = :status", { status: "nonaktif" })
      .andWhere("a.hak_shu = false");

    if (search) {
      qb.andWhere(
        `(LOWER(a.nama) LIKE :search OR a.nomor_anggota LIKE :search)`,
        { search: `%${search.toLowerCase()}%` }
      );
    }

    return qb.orderBy("a.created_at", "DESC").limit(50).getRawMany();
  }

  // ================= Lookup Wajib =================

  async findAllLookupWajib(companyId: string, search?: string) {
    const qb = this.anggotaRepo
      .createQueryBuilder("a")
      .select([
        "a.id as id",
        "a.nama as name",
        "a.nomor_anggota as code",
        "a.nik as nik",
        "a.email as email",
        "a.no_hp as no_hp",
        "a.alamat as alamat",
        "a.foto as foto",
        "a.status as status",
      ])
      .where("a.company_id = :companyId", { companyId });

    if (search) {
      qb.andWhere(
        `(LOWER(a.nama) LIKE :search OR a.nomor_anggota LIKE :search)`,
        { search: `%${search.toLowerCase()}%` }
      );
    }

    return qb.orderBy("a.nama", "ASC").limit(50).getRawMany();
  }

  // ================= DETAIL =================

  async findOne(id: string) {
    // 🔒 TAMBAHAN PENTING (INI YANG DIPERBAIKI)
    if (!isUUID(id)) {
      throw new BadRequestException("ID anggota tidak valid");
    }

    const anggota = await this.anggotaRepo.findOne({ where: { id } });
    if (!anggota) return null;

    const simpanan = await this.simpananRepo.find({
      where: { anggota_id: id },
    });

    const total = simpanan.reduce(
      (acc, s) => acc + Number(s.debit) - Number(s.kredit),
      0
    );

    return {
      ...anggota,
      total_simpanan: total,
      simpanan_detail: simpanan,
    };
  }

  // ================= SUMMARY =================

  async getSummarySHU(anggotaId: string) {
    const result = await this.simpananRepo
      .createQueryBuilder("s")
      .select("COALESCE(SUM(s.debit - s.kredit), 0)", "total_simpanan")
      .where("s.anggota_id = :anggotaId", { anggotaId })
      .getRawOne();

    return {
      total_simpanan: Number(result?.total_simpanan || 0),
      shu_berjalan: 0,
    };
  }

  /* ================= CREATE (REGISTRASI ONLY) ================= */

  async create(
    dto: CreateAnggotaDto,
    companyId: string,
    options?: { skipMutasi?: boolean }
  ) {
    return this.dataSource.transaction(async (manager) => {
      const { nomor, next, cfg } =
        await this.generateNomorAnggota(companyId, manager);

      const exist = await manager.findOne(Anggota, {
        where: { nomor_anggota: nomor, company_id: companyId },
      });

      if (exist) {
        throw new BadRequestException("Nomor anggota sudah terdaftar");
      }

      const anggota = manager.create(Anggota, {
        nomor_anggota: nomor,
        nama: this.clean(dto.nama),
        nik: this.clean(dto.nik),
        tempat_lahir: this.clean(dto.tempat_lahir),
        tanggal_lahir: this.parseDate(dto.tanggal_lahir),
        jenis_kelamin: this.clean(dto.jenis_kelamin),
        no_hp: this.clean(dto.no_hp),
        email: this.clean(dto.email),
        alamat: this.clean(dto.alamat),
        provinsi_id: dto.provinsi_id,
        kabupaten_id: dto.kabupaten_id,
        kecamatan_id: dto.kecamatan_id,
        desa_id: dto.desa_id,
        jenis_keanggotaan: dto.jenis_keanggotaan as JenisKeanggotaanEnum,
        status: StatusAnggotaEnum.NONAKTIF,
        hak_shu: false,
        tanggal_gabung: new Date("1900-01-01"),
        catatan_admin: this.clean(dto.catatan_admin),
        foto: this.validateFilePath(dto.foto),
        dokumen_formulir:
          dto.dokumen_formulir?.filter((f) => !f.startsWith("blob:")) ?? [],
        company_id: companyId,
      });

      const saved = await manager.save(Anggota, anggota);

      // ================= AUTO SYNC KE CUSTOMER (MULTI UNIT) =================

      const units = await manager.query(
        `
        SELECT unit_uuid 
        FROM companies.company_units 
        WHERE company_id = $1
        `,
        [saved.company_id]
      );

      for (const u of units) {
        const existCustomer = await manager.findOne(Customer, {
          where: {
            anggota_id: saved.id,
            unit_uuid: u.unit_uuid,
          },
        });

        if (!existCustomer) {
          await manager.save(Customer, {
            unit_uuid: u.unit_uuid,

            name: saved.nama,
            phone: saved.no_hp || "",
            email: saved.email || undefined,
            address: saved.alamat || undefined,

            code: saved.nomor_anggota,
            anggota_id: saved.id,
            source: "anggota_koperasi",
            company_id: saved.company_id,
          });
        }
      }

      // ================= MUTASI =================

      if (!options?.skipMutasi) {
        await manager.insert("koperasi.anggota_mutasi", {
          anggota_id: saved.id,
          jenis_mutasi: "masuk",
          status_sebelum: null,
          status_sesudah: StatusAnggotaEnum.AKTIF,
          tanggal_efektif: new Date(),
          keterangan: "Registrasi anggota baru",
          created_by: null,
        });
      }

      // ================= UPDATE NOMOR =================

      await manager.update(
        PengaturanAnggota,
        { id: cfg.id },
        { nomor_terakhir: next }
      );

      return saved;
    });
  }


  // ================= FIND BY NIK (ANTI DUPLIKAT) =================
  async findByNik(nik: string, companyId: string) {
    if (!nik) return null;

    return this.anggotaRepo.findOne({
      where: {
        nik,
        company_id: companyId,
      },
    });
  }  

  // ================= SINKRONISASI CUSTOMER =================

  async syncCustomers(companyId: string) {
    return this.dataSource.query(
      `
      INSERT INTO sales.customers (
        unit_uuid,
        name,
        phone,
        email,
        address,
        code,
        anggota_id,
        source,
        company_id
      )
      SELECT
        u.unit_uuid,
        a.nama,
        a.no_hp,
        a.email,
        a.alamat,
        a.nomor_anggota,
        a.id,
        'anggota_koperasi',
        a.company_id
      FROM koperasi.anggota a
      JOIN companies.company_units u 
        ON u.company_id = a.company_id
      LEFT JOIN sales.customers c
        ON c.anggota_id = a.id
        AND c.unit_uuid = u.unit_uuid
      WHERE a.company_id = $1
        AND c.id IS NULL
      `,
      [companyId]
    );
  }  

  // ================= STATUS CONTROL =================
  async setStatus(
    anggotaId: string,
    status: StatusAnggotaEnum
  ) {
    await this.anggotaRepo.update(
      { id: anggotaId },
      { status: status.toLowerCase() as any } // 🔥 INI KUNCINYA
    );
  }
}
