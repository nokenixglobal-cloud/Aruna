//====================================================
// apps\api\src\company-units\company-units.service.ts
//====================================================

import { BadGatewayException, BadRequestException, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { CompanyUnitEntity } from "./entities/company-units.entity";
import { CashAccountEntity } from "../company/accounting/cash-accounts/entities/cash-account.entity";
import { PaymentMethod } from "../company/accounting/accounting-setting/entities/payment-method.entity";

@Injectable()
export class CompanyUnitsService {
  constructor(
    @InjectRepository(CompanyUnitEntity)
    private repo: Repository<CompanyUnitEntity>,

    @InjectRepository(CashAccountEntity)
    private accountRepo: Repository<CashAccountEntity>,

    @InjectRepository(PaymentMethod)
    private paymentMethodRepo: Repository<PaymentMethod>,
  ) {}

  // ================= RELATIONS =================
  private relations = [
    "bidang_usaha",
    "provinsi",
    "kabupaten",
    "kecamatan",
    "desa",
    "bank_accounts",
    "payment_methods",
  ];

  private mapMedia(item: any) {
    const base = process.env.APP_URL || "http://localhost:4000";

    return {
      ...item,
      unit_logo: item.unit_logo
        ? item.unit_logo.startsWith("http")
          ? item.unit_logo
          : `${base}/uploads/unit-logo/${item.unit_logo}`
        : null,

      banner: item.banner
        ? item.banner.startsWith("http")
          ? item.banner
          : `${base}/uploads/unit-banner/${item.banner}`
        : null,
    };
  }

  // ================= FIND ALL =================
  async findAll() {
    const data = await this.repo.find({
      relations: this.relations,
      order: { unit_name: "ASC" },
    });

    return data.map((item) => this.mapMedia(item));
  }


  // ================= FIND ALL BASIC =================
  async findAllBasic(companyId: string) {
    return await this.repo.find({
      where: {
        company_id: companyId,
      },
      select: {
        unit_uuid: true,
        unit_name: true,
      },
      order: {
        unit_name: "ASC",
      },
    });
  }

  // ================= FIND BY COMPANY =================
  async findByCompany(companyId: string) {
    const data = await this.repo.find({
      where: { company_id: companyId },
      relations: this.relations,
      order: { unit_name: "ASC" },
    });

    return data;
  }

  // ================= FIND ONE =================
  async findOne(id: string) {
    const data = await this.repo.findOne({
      where: { unit_uuid: id },
      relations: this.relations,
    });

    if (!data) {
      throw new NotFoundException("Unit usaha tidak ditemukan");
    }

    return this.mapMedia(data);
  }

  async reverseGeocodeUnitAddress(id: string, companyId: string, latitude: number, longitude: number) {
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      throw new BadRequestException("Koordinat lokasi tidak valid");
    }
    const unit = await this.repo.findOne({ where: { unit_uuid: id, company_id: companyId } });
    if (!unit) throw new NotFoundException("Unit usaha tidak ditemukan");

    const apiKey = process.env.GOOGLE_GEOCODING_API_KEY;
    if (!apiKey) throw new ServiceUnavailableException("Google Geocoding API belum dikonfigurasi pada server.");

    const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
    url.searchParams.set("latlng", `${latitude},${longitude}`);
    url.searchParams.set("language", "id");
    url.searchParams.set("key", apiKey);
    let result: any;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Google Geocoding HTTP ${response.status}`);
      result = await response.json();
    } catch {
      throw new BadGatewayException("Alamat dari Google Maps gagal dimuat.");
    }
    if (result.status === "ZERO_RESULTS") return { formatted_address: null, components: {} };
    if (result.status !== "OK" || !result.results?.[0]) {
      const status = String(result.status ?? "UNKNOWN_ERROR");
      const hint = status === "REQUEST_DENIED"
        ? "Periksa API key, pembatasan key, dan status billing project Google Cloud."
        : status === "OVER_QUERY_LIMIT" || status === "OVER_DAILY_LIMIT"
          ? "Kuota atau billing Geocoding API perlu diperiksa."
          : "Periksa konfigurasi Geocoding API dan coba lagi.";
      throw new BadGatewayException(`Google Geocoding gagal (${status}). ${hint}`);
    }

    const address = result.results[0];
    const components = address.address_components ?? [];
    const component = (...types: string[]) => components.find((item: any) => types.some((type) => item.types?.includes(type)))?.long_name ?? null;
    return {
      formatted_address: address.formatted_address ?? null,
      components: {
        province: component("administrative_area_level_1"),
        kabupaten: component("administrative_area_level_2", "locality"),
        kecamatan: component("administrative_area_level_3", "sublocality_level_1"),
        desa: component("administrative_area_level_4", "sublocality_level_2"),
        postal_code: component("postal_code"),
      },
    };
  }

  // ================= CREATE =================
  async create(payload: Partial<CompanyUnitEntity>) {
    const data = this.repo.create(payload);
    return await this.repo.save(data);
  }

  // ================= UPDATE =================
  async update(id: string, payload: any = {}) {
    const existing = await this.repo.findOne({
      where: { unit_uuid: id },
      relations: ["bank_accounts", "payment_methods"],
    });

    if (!existing) {
      throw new NotFoundException("Unit usaha tidak ditemukan");
    }

    // BANK
    const bankIds =
      payload?.bank_accounts ??
      payload?.["bank_accounts[]"] ??
      [];

    // PAYMENT
    const paymentIds =
      payload?.payment_methods ??
      payload?.["payment_methods[]"] ??
      [];

    delete payload.bank_accounts;
    delete payload["bank_accounts[]"];
    delete payload.payment_methods;
    delete payload["payment_methods[]"];
    const updated = this.repo.merge(existing, payload);

    // BANK ACCOUNTS
    const bankArray = (Array.isArray(bankIds) ? bankIds : [bankIds])
      .filter(Boolean)
      .map((item) =>
        typeof item === "object" ? item.id : item
      );

    updated.bank_accounts = bankArray.length
      ? await this.accountRepo.find({
          where: { id: In(bankArray) },
        })
      : [];

    // PAYMENT METHODS
    const paymentArray = (Array.isArray(paymentIds) ? paymentIds : [paymentIds])
      .filter(Boolean)
      .map((item) =>
        typeof item === "object" ? item.id : item
      );

    updated.payment_methods = paymentArray.length
      ? await this.paymentMethodRepo.find({
          where: { id: In(paymentArray) },
        })
      : [];

    const saved = await this.repo.save(updated);
    return this.mapMedia(saved);
  }
  
  // ================= DELETE =================
  async remove(id: string) {
    const existing = await this.findOne(id);

    await this.repo.remove(existing);

    return {
      message: "Unit usaha berhasil dihapus",
    };
  }
}
