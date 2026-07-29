//=============================================================
// D:\aruna\apps\api\src\events\event\services\event.service.ts
//=============================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import { Event } from "../entities/event.entity";
import { EventCategory } from "../entities/event-category.entity";
import slugify from "slugify";

@Injectable()
export class EventService {
  constructor(
    @InjectRepository(Event) private repo: Repository<Event>,
    @InjectRepository(EventCategory) private catRepo: Repository<EventCategory>,
    private dataSource: DataSource,
  ) {}

  private parseDate(value?: any): Date | null {
    if (!value) return null;
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }

  /** 🔥 SLUG AUTO UNIQUE */
  private async generateSlugSafe(baseSlug: string) {
    let slug = baseSlug;
    let counter = 1;

    while (await this.repo.exist({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    return slug;
  }

  // ====================================================
  // CREATE EVENT + AUTO REGISTER APPROVAL
  // ====================================================
  async createFromForm(body, file, user) {
    const category = await this.catRepo.findOne({
      where: { slug: body.category },
    });

    const baseSlug = slugify(body.name || "event", {
      lower: true,
      strict: true,
    });

    const slug = await this.generateSlugSafe(baseSlug);

    const event = this.repo.create({
      name: body.name,
      slug,
      description: body.description || null,
      banner_url: file ? `/uploads/event-banner/${file.filename}` : null,
      province: body.provinsi_name || null,
      city: body.kabupaten_name || null,
      location: body.location || null,
      start_date: this.parseDate(body.start_date),
      end_date: this.parseDate(body.end_date),
      category: category || null,
      is_paid_event: body.enable_coupon === "true",
      organizer_user_id: user.id,
      status: "draft",
      approval_status: "pending",
      visibility: "public",
    } as Partial<Event>);

    const savedEvent = await this.repo.save(event);

    await this.dataSource.query(
      `
      INSERT INTO system.approvals
      (entity_type, entity_id, requested_by, status, created_at)
      VALUES ('event', $1, $2, 'pending', NOW())
      `,
      [savedEvent.id, user.id]
    );

    return savedEvent;
  }

  // ====================================================
  // EVENT PUBLIK
  // ====================================================
  async findPublic() {
    return this.repo.find({
      where: {
        approval_status: "approved",
        status: "published",
        visibility: "public",
      },
      relations: ["category"],
      order: { start_date: "ASC" },
    });
  }

  // ====================================================
  // EVENT MILIK ORGANIZER LOGIN
  // ====================================================
  async findByOrganizer(userId: string) {
    return this.repo.find({
      where: { organizer_user_id: userId },
      relations: ["category"],
      order: { created_at: "DESC" },
    });
  }

  // ====================================================
  // DETAIL EVENT BY SLUG
  // ====================================================
  async findBySlug(slug: string) {
    return this.repo.findOne({
      where: { slug },
      relations: ["category"],
    });
  }

  // ====================================================
  // UPDATE EVENT
  // ====================================================
  async update(id: string, body, file) {
    const event = await this.repo.findOne({ where: { id } });
    if (!event) throw new Error("Event tidak ditemukan");

    if (body.name && body.name !== event.name) {
      const baseSlug = slugify(body.name, { lower: true, strict: true });
      event.slug = await this.generateSlugSafe(baseSlug);
      event.name = body.name;
    }

    event.description = body.description ?? event.description;
    event.location = body.location ?? event.location;
    event.province = body.provinsi_name ?? event.province;
    event.city = body.kabupaten_name ?? event.city;
    event.start_date = this.parseDate(body.start_date) ?? event.start_date;
    event.end_date = this.parseDate(body.end_date) ?? event.end_date;

    if (file) {
      event.banner_url = `/uploads/event-banner/${file.filename}`;
    }

    await this.repo.save(event);
    return event;
  }

  // ====================================================
  // DELETE (SOFT)
  // ====================================================
  async remove(id: string) {
    await this.repo.update(id, { status: "deleted" });
    return { message: "Event dihapus" };
  }
}
