//=============================================
//apps\api\src\marketplace\chat\chat.service.ts
//=============================================

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { Conversation } from "./entities/conversation.entity";
import { Message } from "./entities/message.entity";
import { SendMessageDto } from "./dto/send-message.dto";
import { NotificationsService } from "../../notifications/notifications.service";

type ProductSource = "PRODUCT" | "ASSEMBLED";

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Conversation) private readonly convRepo: Repository<Conversation>,
    private readonly dataSource: DataSource,
    private readonly notifications: NotificationsService,
  ) {}

  async listConversations(userId: string) {
    const conversations = await this.dataSource.query(
      `
      SELECT
        c.id,
        c.type,
        c.rfq_id,
        c.rfq_offer_id,
        c.buyer_id,
        c.seller_id,
        c.created_at,
        CASE WHEN c.buyer_id = $1::uuid THEN c.seller_id ELSE c.buyer_id END AS other_user_id,
        CASE WHEN c.buyer_id = $1::uuid
          THEN COALESCE(NULLIF(seller.nama, ''), NULLIF(seller.email, ''), 'Pengguna')
          ELSE COALESCE(NULLIF(buyer.nama, ''), NULLIF(buyer.email, ''), 'Pengguna')
        END AS other_user_name,
        CASE WHEN c.buyer_id = $1::uuid THEN seller_profile.avatar_url ELSE buyer_profile.avatar_url END AS other_user_avatar_url,
        COALESCE(NULLIF(BTRIM(unit.unit_name), ''), NULLIF(BTRIM(tenant.nama), '')) AS store_name,
        r.title AS context_title,
        r.internal_reference AS context_reference,
        (
          SELECT jsonb_build_object(
            'id', m.id,
            'content', CASE
              WHEN m.message_type = 'product'
                THEN 'Produk: ' || COALESCE(NULLIF(m.content::jsonb->>'name', ''), 'Produk dibagikan')
              WHEN m.message_type = 'rfq_offer'
                THEN 'Ringkasan penawaran RFQ · ' || COALESCE(NULLIF(r.internal_reference, ''), 'RFQ')
              ELSE m.content
            END,
            'created_at', m.created_at,
            'sender_id', m.sender_id
          )
          FROM marketplace.messages m
          WHERE m.conversation_id = c.id AND m.is_deleted = false
          ORDER BY m.created_at DESC LIMIT 1
        ) AS last_message,
        (
          SELECT COUNT(*)::int FROM marketplace.messages m
          WHERE m.conversation_id = c.id
            AND m.sender_id <> $1::uuid
            AND m.is_read = false
            AND m.is_deleted = false
        ) AS unread_count
      FROM marketplace.conversations c
      LEFT JOIN core.users buyer ON buyer.id = c.buyer_id
      LEFT JOIN core.users seller ON seller.id = c.seller_id
      LEFT JOIN core.user_profiles buyer_profile ON buyer_profile.user_id = buyer.id
      LEFT JOIN core.user_profiles seller_profile ON seller_profile.user_id = seller.id
      LEFT JOIN LATERAL (
        SELECT
          COALESCE(assembled.tenant_id, product.tenant_id) AS tenant_id,
          COALESCE(assembled.unit_uuid, product.unit_uuid) AS unit_uuid
        FROM marketplace.messages product_message
        LEFT JOIN inventory.products product
          ON product.id::text = product_message.content::jsonb->>'product_id'
          AND COALESCE(product_message.content::jsonb->>'product_source', 'PRODUCT') <> 'ASSEMBLED'
        LEFT JOIN inventory.products_assembled assembled
          ON assembled.id::text = product_message.content::jsonb->>'product_id'
          AND product_message.content::jsonb->>'product_source' = 'ASSEMBLED'
        WHERE product_message.conversation_id = c.id
          AND product_message.message_type = 'product'
          AND product_message.is_deleted = false
        ORDER BY product_message.created_at DESC
        LIMIT 1
      ) product_context ON TRUE
      LEFT JOIN companies.company_units unit ON unit.unit_uuid = product_context.unit_uuid
      LEFT JOIN core.tenants tenant ON tenant.id = product_context.tenant_id
      LEFT JOIN marketplace.rfqs r ON r.id = c.rfq_id
      WHERE c.buyer_id = $1::uuid OR c.seller_id = $1::uuid
      ORDER BY COALESCE(
        (SELECT MAX(m.created_at) FROM marketplace.messages m WHERE m.conversation_id = c.id AND m.is_deleted = false),
        c.created_at
      ) DESC
      `,
      [userId],
    );
    return { success: true, user_id: userId, conversations };
  }

  async startConversation(
    buyerId: string,
    input: { product_id: string; product_source?: ProductSource },
  ) {
    if (!input?.product_id) throw new BadRequestException("Produk tujuan chat wajib dipilih.");
    const source: ProductSource = input.product_source === "ASSEMBLED" ? "ASSEMBLED" : "PRODUCT";
    const rows = source === "ASSEMBLED"
      ? await this.dataSource.query(
          `SELECT
             ap.id, ap.name, ap.slug,
             COALESCE(NULLIF(ap.image_url, ''), ap.gallery->>0) AS image_url,
             ap.tenant_id, ap.unit_uuid,
             (
               SELECT snapshot.estimated_price
               FROM inventory.product_assembled_cost_snapshots snapshot
               WHERE snapshot.assembled_product_id = ap.id
                 AND snapshot.tenant_id IS NOT DISTINCT FROM ap.tenant_id
                 AND snapshot.unit_uuid IS NOT DISTINCT FROM ap.unit_uuid
               ORDER BY snapshot.created_at DESC
               LIMIT 1
             ) AS price
           FROM inventory.products_assembled ap
           WHERE ap.id = $1::uuid AND ap.is_active = true
             AND ap.is_published = true AND ap.deleted_at IS NULL
           LIMIT 1`,
          [input.product_id],
        )
      : await this.dataSource.query(
          `SELECT
             p.id, p.name, p.slug,
             COALESCE(NULLIF(p.image_url, ''), p.gallery->>0) AS image_url,
             p.tenant_id, p.unit_uuid,
             p.price_mode,
             COALESCE(
               NULLIF(p.final_price, 0),
               NULLIF(p.discount_price, 0),
               NULLIF(p.price, 0),
               (
                 SELECT MIN(NULLIF(pv.price, 0))
                 FROM inventory.product_variants pv
                 WHERE pv.product_id = p.id AND pv.is_active = true
               )
             ) AS price
           FROM inventory.products p
           WHERE p.id = $1::uuid AND p.is_active = true
             AND p.is_published = true AND p.deleted_at IS NULL
           LIMIT 1`,
          [input.product_id],
        );
    const product = rows?.[0];
    if (!product) throw new NotFoundException("Produk tidak ditemukan atau tidak dipublikasikan.");
    if (await this.isStoreOwner(buyerId, product)) {
      throw new ForbiddenException("Anda tidak dapat memulai chat dengan toko milik akun sendiri.");
    }

    const sellerId = await this.resolveSellerId(product, buyerId);
    if (!sellerId) throw new NotFoundException("Akun penjual untuk produk ini belum tersedia.");
    if (sellerId === buyerId) throw new ForbiddenException("Anda tidak dapat memulai chat dengan akun toko sendiri.");

    const result = await this.dataSource.transaction(async (manager) => {
      await manager.query(
        "SELECT pg_advisory_xact_lock(hashtext($1))",
        [`marketplace-chat:${[buyerId, sellerId].sort().join(":")}`],
      );
      let conversation = await manager.getRepository(Conversation).findOne({
        where: [
          { type: "direct", buyer_id: buyerId, seller_id: sellerId },
          { type: "direct", buyer_id: sellerId, seller_id: buyerId },
        ],
      });
      let created = false;

      if (!conversation) {
        conversation = await manager.getRepository(Conversation).save(
          manager.getRepository(Conversation).create({
            type: "direct",
            buyer_id: buyerId,
            seller_id: sellerId,
          }),
        );
        created = true;
      }

      await manager.query(
        `INSERT INTO marketplace.conversation_participants (conversation_id, user_id)
         VALUES ($1::uuid, $2::uuid), ($1::uuid, $3::uuid)
         ON CONFLICT (conversation_id, user_id) DO NOTHING`,
        [conversation.id, conversation.buyer_id, conversation.seller_id],
      );

      const existingProductContext = created
        ? []
        : await manager.query(
            `SELECT id FROM marketplace.messages
             WHERE conversation_id = $1::uuid
               AND message_type = 'product'
               AND is_deleted = false
               AND content::jsonb->>'product_id' = $2::text
             LIMIT 1`,
            [conversation.id, product.id],
          );
      const shouldSendProductContext = existingProductContext.length === 0;

      if (shouldSendProductContext) {
        const productMessage = JSON.stringify({
          kind: "product",
          caption: "Saya ingin bertanya tentang produk ini.",
          product_id: product.id,
          product_source: source,
          name: product.name,
          image_url: product.image_url ?? null,
          price: product.price === null || product.price === undefined ? null : Number(product.price),
          has_variants: source === "PRODUCT" && product.price_mode === "VARIANT",
          href: `/products/${encodeURIComponent(product.slug || product.id)}`,
        });
        await manager.getRepository(Message).save(
          manager.getRepository(Message).create({
            conversation_id: conversation.id,
            sender_id: buyerId,
            content: productMessage,
            message_type: "product",
            is_read: false,
          }),
        );
      }

      return {
        success: true,
        conversation,
        product_context_sent: shouldSendProductContext,
      };
    });
    if (result.product_context_sent) {
      await this.notifications.notifyUser(sellerId, "chat", {
        title: "Pertanyaan produk baru",
        message: `Pembeli memulai percakapan tentang ${product.name}.`,
        ref_id: result.conversation.id,
        ref_type: "conversation",
        url: `/dashboard/chat?conversationId=${encodeURIComponent(result.conversation.id)}`,
      });
    }
    return result;
  }

  private async resolveSellerId(product: { tenant_id?: string | null; unit_uuid?: string | null }, buyerId: string) {
    if (product.tenant_id) {
      const rows = await this.dataSource.query(
        `
        SELECT u.id
        FROM core.users u
        WHERE u.tenant_id = $1::uuid AND u.id <> $2::uuid
        ORDER BY EXISTS (
          SELECT 1 FROM core.user_roles ur
          JOIN core.roles r ON r.id = ur.role_id
          WHERE ur.user_id = u.id AND LOWER(r.name) = 'owner'
        ) DESC, u.id
        LIMIT 1
        `,
        [product.tenant_id, buyerId],
      );
      return rows?.[0]?.id ?? null;
    }

    if (product.unit_uuid) {
      const rows = await this.dataSource.query(
        `
        SELECT u.id
        FROM companies.company_units cu
        JOIN core.users u ON u.company_id = cu.company_id
        WHERE cu.unit_uuid = $1::uuid
          AND cu.is_active = true
          AND u.id <> $2::uuid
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
          )
        ORDER BY EXISTS (
          SELECT 1 FROM core.user_roles ur
          JOIN core.roles r ON r.id = ur.role_id
          WHERE ur.user_id = u.id AND LOWER(r.name) = 'owner'
        ) DESC, u.id
        LIMIT 1
        `,
        [product.unit_uuid, buyerId],
      );
      return rows?.[0]?.id ?? null;
    }

    return null;
  }

  private async isStoreOwner(userId: string, product: { tenant_id?: string | null; unit_uuid?: string | null }) {
    const rows = await this.dataSource.query(
      `
      SELECT EXISTS (
        SELECT 1 FROM core.users u
        WHERE u.id = $1::uuid AND (
          ($2::uuid IS NOT NULL AND u.tenant_id = $2::uuid)
          OR ($3::uuid IS NOT NULL AND u.company_id IS NOT NULL AND (
            EXISTS (
              SELECT 1 FROM companies.company_manpower mp
              WHERE mp.user_id = u.id AND mp.company_id = u.company_id
                AND mp.unit_usaha_id = $3::uuid AND mp.penempatan_type = 'unit'
            )
            OR EXISTS (
              SELECT 1 FROM companies.company_units cu
              WHERE cu.unit_uuid = $3::uuid AND cu.company_id = u.company_id
                AND EXISTS (
                  SELECT 1 FROM core.user_roles ur
                  JOIN core.roles r ON r.id = ur.role_id
                  WHERE ur.user_id = u.id AND LOWER(r.name) = 'owner'
                )
            )
          ))
        )
      ) AS is_owner
      `,
      [userId, product.tenant_id ?? null, product.unit_uuid ?? null],
    );
    return rows?.[0]?.is_owner === true || rows?.[0]?.is_owner === "true";
  }

  private async validateConversationAccess(userId: string, conversationId: string) {
    const rows = await this.dataSource.query(
      `SELECT id, buyer_id, seller_id FROM marketplace.conversations
       WHERE id = $1::uuid AND (buyer_id = $2::uuid OR seller_id = $2::uuid) LIMIT 1`,
      [conversationId, userId],
    );
    if (!rows?.length) throw new NotFoundException("Percakapan tidak ditemukan atau Anda bukan pesertanya.");
    return rows[0] as { id: string; buyer_id: string; seller_id: string };
  }

  async sendMessage(userId: string, dto: SendMessageDto) {
    if (!dto.content?.trim()) throw new BadRequestException("Isi pesan tidak boleh kosong.");
    const conversation = await this.validateConversationAccess(userId, dto.conversationId);
    const saved = await this.dataSource.transaction(async (manager) => {
      const message = manager.create(Message, {
        conversation_id: conversation.id,
        sender_id: userId,
        content: dto.content.trim(),
        message_type: dto.messageType || "text",
        is_read: false,
      });
      const result = await manager.save(message);
      await manager.query(
        `UPDATE marketplace.conversation_participants SET last_read_at = NOW()
         WHERE conversation_id = $1::uuid AND user_id = $2::uuid`,
        [conversation.id, userId],
      );
      return result;
    });
    const recipientId = conversation.buyer_id === userId
      ? conversation.seller_id
      : conversation.buyer_id;
    await this.notifications.notifyUser(recipientId, "chat", {
      title: "Pesan chat baru",
      message: dto.messageType === "product" ? "Anda menerima pesan produk baru." : dto.content.trim().slice(0, 180),
      ref_id: conversation.id,
      ref_type: "conversation",
      url: conversation.buyer_id === recipientId
        ? `/buyer/chat?conversationId=${encodeURIComponent(conversation.id)}`
        : `/dashboard/chat?conversationId=${encodeURIComponent(conversation.id)}`,
    });
    return { success: true, message: saved };
  }

  async editMessage(userId: string, conversationId: string, messageId: string, content: string) {
    const nextContent = String(content ?? "").trim();
    if (!nextContent) throw new BadRequestException("Isi pesan tidak boleh kosong.");
    if (nextContent.length > 10000) throw new BadRequestException("Pesan maksimal 10.000 karakter.");
    await this.validateConversationAccess(userId, conversationId);

    const existing = await this.dataSource.query(
      `SELECT id FROM marketplace.messages
       WHERE id = $1::uuid AND conversation_id = $2::uuid
         AND sender_id = $3::uuid AND is_deleted = false
         AND message_type = 'text'
       LIMIT 1`,
      [messageId, conversationId, userId],
    );
    if (!existing?.length) throw new NotFoundException("Pesan tidak ditemukan atau tidak dapat diedit.");

    const rows = await this.dataSource.query(
      `UPDATE marketplace.messages SET content = $4
       WHERE id = $1::uuid AND conversation_id = $2::uuid AND sender_id = $3::uuid
       RETURNING id, conversation_id, sender_id, message_type, content, created_at, is_read`,
      [messageId, conversationId, userId, nextContent],
    );
    return { success: true, message: rows[0] };
  }

  async deleteMessage(userId: string, conversationId: string, messageId: string) {
    await this.validateConversationAccess(userId, conversationId);
    const rows = await this.dataSource.query(
      `UPDATE marketplace.messages SET is_deleted = true
       WHERE id = $1::uuid AND conversation_id = $2::uuid
         AND sender_id = $3::uuid AND is_deleted = false
         AND message_type <> 'rfq_offer'
       RETURNING id`,
      [messageId, conversationId, userId],
    );
    if (!rows?.length) throw new NotFoundException("Pesan tidak ditemukan atau sudah dihapus.");
    return { success: true, message_id: messageId };
  }

  async getMessages(userId: string, conversationId: string) {
    await this.validateConversationAccess(userId, conversationId);
    await this.markConversationAsRead(userId, conversationId);
    const messages = await this.dataSource.query(
      `
      SELECT
        m.id,
        m.conversation_id,
        m.sender_id,
        COALESCE(NULLIF(u.nama, ''), NULLIF(u.email, ''), 'Pengguna') AS sender_name,
        m.message_type,
        m.content,
        m.created_at,
        m.is_deleted,
        m.is_read
      FROM marketplace.messages m
      LEFT JOIN core.users u ON u.id = m.sender_id
      WHERE m.conversation_id = $1::uuid AND m.is_deleted = false
      ORDER BY m.created_at ASC
      `,
      [conversationId],
    );
    return { success: true, messages };
  }

  async getUnreadCount(userId: string) {
    const rows = await this.dataSource.query(
      `SELECT COUNT(*)::int AS unread FROM marketplace.messages m
       JOIN marketplace.conversations c ON c.id = m.conversation_id
       WHERE m.sender_id <> $1::uuid AND m.is_read = false AND m.is_deleted = false
         AND (c.buyer_id = $1::uuid OR c.seller_id = $1::uuid)`,
      [userId],
    );
    return { success: true, count: Number(rows?.[0]?.unread ?? 0) };
  }

  async markConversationAsRead(userId: string, conversationId: string) {
    await this.validateConversationAccess(userId, conversationId);
    await this.dataSource.transaction(async (manager) => {
      await manager.query(
        `UPDATE marketplace.messages SET is_read = true
         WHERE conversation_id = $1::uuid AND sender_id <> $2::uuid AND is_read = false`,
        [conversationId, userId],
      );
      await manager.query(
        `UPDATE marketplace.conversation_participants SET last_read_at = NOW()
         WHERE conversation_id = $1::uuid AND user_id = $2::uuid`,
        [conversationId, userId],
      );
    });
    return { success: true };
  }
}
