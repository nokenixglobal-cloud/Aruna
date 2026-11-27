//==============================================================
// apps\api\src\notifications\notifications.service.ts
//==============================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { Notification } from "./entities/notification.entity";
import { CreateNotificationDto } from "./dto/create-notification.dto";
import { BusinessNotificationSettingsService } from "./business-notification-settings.service";

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly repo: Repository<Notification>,
    private readonly dataSource: DataSource,
    private readonly businessSettings: BusinessNotificationSettingsService,
  ) {}

  private categoryFromType(type?: string): "transaksi" | "chat" | "promo" | "system" {
    const value = String(type ?? "").toLowerCase();
    if (["transaksi", "transaction", "order", "payment", "shipping"].includes(value)) return "transaksi";
    if (["chat", "message"].includes(value)) return "chat";
    if (["promo", "promotion", "announcement"].includes(value)) return "promo";
    return "system";
  }

  async notifyUser(
    userId: string,
    category: "transaksi" | "chat" | "promo" | "system",
    input: Omit<CreateNotificationDto, "user_id" | "type"> & { type?: string },
  ) {
    try {
      let preferences: Array<{ notifications_enabled?: boolean; notification_categories?: Record<string, boolean> }> = [];
      try {
        preferences = await this.dataSource.query(
          `SELECT notifications_enabled, notification_categories
           FROM core.user_preferences WHERE user_id = $1::uuid LIMIT 1`,
          [userId],
        );
      } catch (error) {
        // Preserve the global opt-out when the optional category column is
        // missing, and keep delivery working if preferences are unavailable.
        try {
          preferences = await this.dataSource.query(
            `SELECT notifications_enabled
             FROM core.user_preferences WHERE user_id = $1::uuid LIMIT 1`,
            [userId],
          );
        } catch (preferenceError) {
          console.warn("Preferensi notifikasi belum dapat dibaca; memakai default aktif:", preferenceError ?? error);
        }
      }
      const preference = preferences?.[0];
      const categories = preference?.notification_categories ?? {};
      if (preference?.notifications_enabled === false || categories[category] === false) return null;

      return await this.repo.save(this.repo.create({
        ...input,
        user_id: userId,
        type: category,
      }));
    } catch (error) {
      // Notification failure should not roll back the business operation.
      console.error("Gagal menyimpan notifikasi:", error);
      return null;
    }
  }

  async notifyContextUsers(
    tenantId: string | null | undefined,
    unitUuid: string | null | undefined,
    category: "transaksi" | "chat" | "promo" | "system",
    input: Omit<CreateNotificationDto, "user_id" | "type"> & { type?: string },
    excludeUserIds: string[] = [],
  ) {
    try {
      let settingsScope: "company" | "tenant" | null = null;
      let settingsScopeId: string | null = null;
      if (tenantId) {
        settingsScope = "tenant";
        settingsScopeId = tenantId;
      } else if (unitUuid) {
        const companyRows = await this.dataSource.query(
          `SELECT company_id::text AS company_id
           FROM companies.company_units
           WHERE unit_uuid = $1::uuid
           LIMIT 1`,
          [unitUuid],
        );
        if (companyRows[0]?.company_id) {
          settingsScope = "company";
          settingsScopeId = String(companyRows[0].company_id);
        }
      }
      if (settingsScope && settingsScopeId
        && !(await this.businessSettings.isEnabled(settingsScope, settingsScopeId, category))) return;

      let recipients: Array<{ id: string }> = [];
      if (tenantId) {
        recipients = await this.dataSource.query(
          `SELECT id FROM core.users WHERE tenant_id = $1::uuid`,
          [tenantId],
        );
      } else if (unitUuid) {
        recipients = await this.dataSource.query(
          `SELECT DISTINCT u.id
           FROM companies.company_units cu
           JOIN core.users u ON u.company_id = cu.company_id
           WHERE cu.unit_uuid = $1::uuid AND cu.is_active = TRUE
             AND (
               EXISTS (
                 SELECT 1 FROM companies.company_manpower mp
                 WHERE mp.user_id = u.id AND mp.company_id = u.company_id
                   AND mp.unit_usaha_id = cu.unit_uuid AND mp.penempatan_type = 'unit'
               )
               OR EXISTS (
                 SELECT 1 FROM core.user_roles ur
                 JOIN core.roles r ON r.id = ur.role_id
                 WHERE ur.user_id = u.id AND LOWER(r.name) = 'owner'
               )
             )`,
          [unitUuid],
        );
      }
      await Promise.all(recipients
        .map((recipient) => recipient.id)
        .filter((id) => !excludeUserIds.includes(id))
        .map((id) => this.notifyUser(id, category, input)));
    } catch (error) {
      console.error("Gagal menentukan penerima notifikasi:", error);
    }
  }

  /**
   * Backfill pending closed-RFQ invitations when the inbox or unread badge is
   * requested. This also covers invitations published before this sync existed.
   */
  private async syncRFQInvitations(userId: string) {
    try {
      const preferences = await this.dataSource.query(
        `SELECT notifications_enabled, notification_categories
         FROM core.user_preferences WHERE user_id = $1::uuid LIMIT 1`,
        [userId],
      );
      const preference = preferences?.[0];
      if (preference?.notifications_enabled === false
        || preference?.notification_categories?.system === false) return;

      const invitations = await this.dataSource.query(
        `SELECT DISTINCT invitation.rfq_id::text AS rfq_id, invitation.entity_type,
                invitation.entity_id::text AS entity_id, invitation.title,
                invitation.internal_reference, invitation.submission_deadline
         FROM (
           SELECT r.id AS rfq_id, 'COMPANY'::text AS entity_type, ir.company_id AS entity_id,
                  r.title, r.internal_reference, r.submission_deadline
           FROM marketplace.rfq_invited_recipients ir
           JOIN marketplace.rfqs r ON r.id = ir.rfq_id
           JOIN companies.company c ON c.id = ir.company_id
           LEFT JOIN core.users u ON u.id = $1::uuid AND u.company_id = ir.company_id
           WHERE r.rfq_type = 'tertutup' AND r.status = 'PUBLISHED'
             AND r.submission_deadline > now()
             AND (c.owner_user_id = $1::uuid OR c.user_id = $1::uuid OR EXISTS (
               SELECT 1
               FROM core.user_roles ur
               LEFT JOIN core.roles role ON role.id = ur.role_id
               LEFT JOIN core.role_scopes role_scope ON role_scope.id = role.scope_id
               LEFT JOIN core.company_roles company_role ON company_role.id = ur.company_role_id
               LEFT JOIN core.role_scopes company_scope ON company_scope.id = company_role.scope_id
               WHERE ur.user_id = u.id
                 AND ((LOWER(role.name) = 'owner' AND role_scope.code = 'COMPANY')
                   OR (LOWER(company_role.name) = 'owner' AND company_scope.code = 'COMPANY'
                     AND company_role.company_id = ir.company_id))
             ))
             AND NOT EXISTS (
               SELECT 1 FROM core.notifications n
               WHERE n.user_id = $1::uuid AND n.ref_id::text = r.id::text
                 AND n.ref_type = 'rfq_invitation_company'
             )
           UNION ALL
           SELECT r.id AS rfq_id, 'TENANT'::text AS entity_type, ir.tenant_id AS entity_id,
                  r.title, r.internal_reference, r.submission_deadline
           FROM marketplace.rfq_invited_recipients ir
           JOIN marketplace.rfqs r ON r.id = ir.rfq_id
           JOIN core.users u ON u.id = $1::uuid AND u.tenant_id = ir.tenant_id
           WHERE r.rfq_type = 'tertutup' AND r.status = 'PUBLISHED'
             AND r.submission_deadline > now()
             AND NOT EXISTS (
               SELECT 1 FROM core.notifications n
               WHERE n.user_id = $1::uuid AND n.ref_id::text = r.id::text
                 AND n.ref_type = 'rfq_invitation_tenant'
             )
         ) invitation`,
        [userId],
      );

      await Promise.all(invitations.map((invitation: any) => {
        const isCompany = invitation.entity_type === "COMPANY";
        return this.notifyUser(userId, "system", {
          title: "Undangan RFQ baru",
          message: `Anda diundang mengikuti RFQ “${invitation.title}” (${invitation.internal_reference}). Batas penawaran: ${new Date(invitation.submission_deadline).toLocaleDateString("id-ID")}.`,
          ref_id: invitation.rfq_id,
          ref_type: isCompany ? "rfq_invitation_company" : "rfq_invitation_tenant",
          url: isCompany
            ? `/dashboard/rfq-center/penawaran/${invitation.rfq_id}`
            : `/dashboard/${encodeURIComponent(invitation.entity_id)}/rfq-center/penawaran/${invitation.rfq_id}`,
        });
      }));
    } catch (error) {
      // Keep notification reads available if RFQ invitation sync is unavailable.
      console.error("Gagal menyinkronkan undangan RFQ ke notifikasi:", error);
    }
  }

  create(dto: CreateNotificationDto) {
    return this.notifyUser(dto.user_id, this.categoryFromType(dto.type), dto);
  }

  async findByUser(userId: string) {
    await this.syncRFQInvitations(userId);
    return this.repo.find({
      where: { user_id: userId },
      order: { created_at: "DESC" },
    });
  }

  async recentForUser(userId: string) {
    return this.repo.find({
      where: { user_id: userId },
      order: { created_at: "DESC" },
      take: 20,
    });
  }

  async unreadCount(userId: string) {
    await this.syncRFQInvitations(userId);
    return this.repo.count({
      where: { user_id: userId, is_read: false },
    });
  }

  async markRead(id: string, userId: string) {
    await this.repo.update({ id, user_id: userId }, { is_read: true });
  }

  async markManyRead(ids: string[], userId: string) {
    if (!ids.length) return;
    await this.repo.createQueryBuilder()
      .update(Notification)
      .set({ is_read: true })
      .where("id IN (:...ids)", { ids })
      .andWhere("user_id = :userId", { userId })
      .execute();
  }
}
