import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { MarketplaceHeaderAnnouncementEntity } from "./entities/marketplace-header-announcement.entity";
import { SaveMarketplaceHeaderAnnouncementDto } from "./dto/save-marketplace-header-announcement.dto";
import { UpdateMarketplaceHeaderAnnouncementDto } from "./dto/update-marketplace-header-announcement.dto";

type AdminIdentity = { id?: string };

@Injectable()
export class MarketplaceHeaderAnnouncementsService {
  constructor(
    @InjectRepository(MarketplaceHeaderAnnouncementEntity)
    private readonly repository: Repository<MarketplaceHeaderAnnouncementEntity>,
  ) {}

  async findAll() {
    return this.repository.find({
      order: { sort_order: "ASC", created_at: "DESC" },
    });
  }

  async findPublic() {
    const now = new Date();
    return this.repository
      .createQueryBuilder("announcement")
      .where("announcement.is_active = true")
      .andWhere("(announcement.starts_at IS NULL OR announcement.starts_at <= :now)", { now })
      .andWhere("(announcement.ends_at IS NULL OR announcement.ends_at >= :now)", { now })
      .orderBy("announcement.sort_order", "ASC")
      .addOrderBy("announcement.created_at", "ASC")
      .getMany();
  }

  async create(dto: SaveMarketplaceHeaderAnnouncementDto, admin?: AdminIdentity) {
    const entity = this.repository.create({
      ...this.normalize(dto),
      created_by: admin?.id ?? null,
    });
    return this.repository.save(entity);
  }

  async update(id: string, dto: UpdateMarketplaceHeaderAnnouncementDto) {
    const entity = await this.repository.findOneBy({ id });
    if (!entity) throw new NotFoundException("Pengumuman tidak ditemukan.");

    const normalized = this.normalize(dto);
    Object.assign(entity, normalized);
    this.assertSchedule(entity.starts_at, entity.ends_at);
    return this.repository.save(entity);
  }

  async setActive(id: string, isActive: boolean) {
    if (typeof isActive !== "boolean") {
      throw new BadRequestException("Status aktif harus berupa true atau false.");
    }
    const entity = await this.repository.findOneBy({ id });
    if (!entity) throw new NotFoundException("Pengumuman tidak ditemukan.");
    entity.is_active = isActive;
    return this.repository.save(entity);
  }

  async remove(id: string) {
    const result = await this.repository.delete({ id });
    if (!result.affected) throw new NotFoundException("Pengumuman tidak ditemukan.");
    return { success: true };
  }

  private normalize(dto: SaveMarketplaceHeaderAnnouncementDto | UpdateMarketplaceHeaderAnnouncementDto) {
    const normalized: Partial<MarketplaceHeaderAnnouncementEntity> = {};
    if (dto.message !== undefined) {
      const message = dto.message.trim();
      if (!message) throw new BadRequestException("Teks pengumuman wajib diisi.");
      normalized.message = message;
    }
    if (dto.is_active !== undefined) normalized.is_active = dto.is_active;
    if (dto.sort_order !== undefined) normalized.sort_order = dto.sort_order;
    if (dto.starts_at !== undefined) normalized.starts_at = this.parseDate(dto.starts_at, false);
    if (dto.ends_at !== undefined) normalized.ends_at = this.parseDate(dto.ends_at, true);
    this.assertSchedule(normalized.starts_at, normalized.ends_at);
    return normalized;
  }

  private parseDate(value: string | null | undefined, endOfDay: boolean): Date | null {
    if (value == null || value === "") return null;
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`
      : value;
    const date = new Date(normalized);
    if (!Number.isFinite(date.getTime())) throw new BadRequestException("Tanggal pengumuman tidak valid.");
    return date;
  }

  private assertSchedule(startsAt?: Date | null, endsAt?: Date | null) {
    if (startsAt && endsAt && startsAt.getTime() > endsAt.getTime()) {
      throw new BadRequestException("Tanggal akhir harus sama dengan atau setelah tanggal mulai.");
    }
  }
}
