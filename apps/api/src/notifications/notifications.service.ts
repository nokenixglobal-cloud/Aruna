//==============================================================
// D:\aruna\apps\api\src\notifications\notifications.service.ts
//==============================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Notification } from "./entities/notification.entity";
import { CreateNotificationDto } from "./dto/create-notification.dto";

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private repo: Repository<Notification>
  ) {}

  create(dto: CreateNotificationDto) {
    const notif = this.repo.create(dto);
    return this.repo.save(notif);
  }

  findByUser(userId: string) {
    return this.repo.find({
      where: { user_id: userId },
      order: { created_at: "DESC" },
    });
  }

  unreadCount(userId: string) {
    return this.repo.count({
      where: { user_id: userId, is_read: false },
    });
  }

  async markRead(id: string) {
    await this.repo.update(id, { is_read: true });
  }

  async markManyRead(ids: string[]) {
    await this.repo.update(ids, { is_read: true });
  }
}
