import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { MarketplaceHeroBannerEntity } from "./entities/marketplace-hero-banner.entity";
import { SaveMarketplaceHeroBannerDto } from "./dto/save-marketplace-hero-banner.dto";
import { UpdateMarketplaceHeroBannerDto } from "./dto/update-marketplace-hero-banner.dto";

type AdminIdentity = { id?: string };

@Injectable()
export class MarketplaceHeroBannersService {
  constructor(@InjectRepository(MarketplaceHeroBannerEntity) private readonly repository: Repository<MarketplaceHeroBannerEntity>) {}

  findAll() {
    return this.repository.find({ order: { sort_order: "ASC", created_at: "DESC" } });
  }

  findPublic() {
    const now = new Date();
    return this.repository.createQueryBuilder("banner")
      .where("banner.is_active = true")
      .andWhere("(banner.starts_at IS NULL OR banner.starts_at <= :now)", { now })
      .andWhere("(banner.ends_at IS NULL OR banner.ends_at >= :now)", { now })
      .orderBy("banner.sort_order", "ASC")
      .addOrderBy("banner.created_at", "ASC")
      .getMany();
  }

  async create(dto: SaveMarketplaceHeroBannerDto, admin?: AdminIdentity) {
    const banner = this.repository.create({ ...this.normalize(dto), created_by: admin?.id ?? null });
    return this.repository.save(banner);
  }

  async update(id: string, dto: UpdateMarketplaceHeroBannerDto) {
    const banner = await this.repository.findOneBy({ id });
    if (!banner) throw new NotFoundException("Banner marketplace tidak ditemukan.");
    Object.assign(banner, this.normalize(dto));
    this.assertSchedule(banner.starts_at, banner.ends_at);
    return this.repository.save(banner);
  }

  async setActive(id: string, isActive: boolean) {
    if (typeof isActive !== "boolean") throw new BadRequestException("Status aktif harus berupa true atau false.");
    const banner = await this.repository.findOneBy({ id });
    if (!banner) throw new NotFoundException("Banner marketplace tidak ditemukan.");
    banner.is_active = isActive;
    return this.repository.save(banner);
  }

  async remove(id: string) {
    const result = await this.repository.delete({ id });
    if (!result.affected) throw new NotFoundException("Banner marketplace tidak ditemukan.");
    return { success: true };
  }

  private normalize(dto: SaveMarketplaceHeroBannerDto | UpdateMarketplaceHeroBannerDto): Partial<MarketplaceHeroBannerEntity> {
    const result: Partial<MarketplaceHeroBannerEntity> = {};
    if (dto.title !== undefined) result.title = dto.title?.trim() || null;
    if (dto.subtitle !== undefined) result.subtitle = dto.subtitle?.trim() || null;
    if (dto.image_url !== undefined) {
      const imageUrl = dto.image_url.trim();
      if (!imageUrl) throw new BadRequestException("Gambar banner wajib dipilih.");
      result.image_url = imageUrl;
    }
    if (dto.image_alt !== undefined) result.image_alt = dto.image_alt?.trim() || null;
    if (dto.button_text !== undefined) result.button_text = dto.button_text?.trim() || null;
    if (dto.button_url !== undefined) {
      const buttonUrl = dto.button_url?.trim() || "";
      if (buttonUrl && !buttonUrl.startsWith("/") && !/^https?:\/\//i.test(buttonUrl)) {
        throw new BadRequestException("Tautan tombol harus berupa URL http/https atau path internal.");
      }
      if (buttonUrl.startsWith("//")) throw new BadRequestException("Tautan protokol relatif tidak diizinkan.");
      result.button_url = buttonUrl || null;
    }
    if (dto.is_active !== undefined) result.is_active = dto.is_active;
    if (dto.sort_order !== undefined) result.sort_order = dto.sort_order;
    if (dto.starts_at !== undefined) result.starts_at = this.parseDate(dto.starts_at, false);
    if (dto.ends_at !== undefined) result.ends_at = this.parseDate(dto.ends_at, true);
    this.assertSchedule(result.starts_at, result.ends_at);
    return result;
  }

  private parseDate(value: string | null | undefined, endOfDay: boolean): Date | null {
    if (value == null || value === "") return null;
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z` : value;
    const date = new Date(normalized);
    if (!Number.isFinite(date.getTime())) throw new BadRequestException("Tanggal banner tidak valid.");
    return date;
  }

  private assertSchedule(startsAt?: Date | null, endsAt?: Date | null) {
    if (startsAt && endsAt && startsAt.getTime() > endsAt.getTime()) {
      throw new BadRequestException("Tanggal akhir harus sama dengan atau setelah tanggal mulai.");
    }
  }
}
