//======================================================================
// apps/api/src/modules/inventory/order/orders.service.ts
//======================================================================

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';

import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderItemAssembledSpec } from './entities/order-item-assembled-spec.entity';

import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { NotificationsService } from '../../../notifications/notifications.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,

    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,

    @InjectRepository(OrderItemAssembledSpec)
    private readonly assembledSpecRepo: Repository<OrderItemAssembledSpec>,

    private readonly dataSource: DataSource,
    private readonly notifications: NotificationsService,
  ) {}

  //====================================================================
  // OWNERSHIP
  //====================================================================

  private validateOwnership(
    tenantId?: string | null,
    unitUuid?: string | null,
  ): void {
    const hasTenant = !!tenantId;
    const hasUnit = !!unitUuid;

    if (hasTenant === hasUnit) {
      throw new BadRequestException(
        'Order harus memiliki tepat satu scope: tenant_id atau unit_uuid.',
      );
    }
  }

  //====================================================================
  // ORDER NUMBER
  //====================================================================

  private generateOrderNumber(): string {
    return `ORD-${Date.now()}`;
  }

  //====================================================================
  // CREATE ORDER
  //====================================================================

  async createOrder(dto: CreateOrderDto, customerUserId?: string, marketplaceFeeAmount = 0, shippingQuote?: { destination_postal_code?: string | null }) {
    const tenantId = dto.tenant_id ?? null;
    const unitUuid =
      dto.unit_uuid ??
      (dto as any).unit_id ??
      null;

    this.validateOwnership(tenantId, unitUuid);

    if (!dto.items?.length) {
      throw new BadRequestException(
        'Order minimal memiliki satu item.',
      );
    }

    const createdOrder = await this.dataSource.transaction(async (manager) => {
      const order = manager.create(Order, {
        tenant_id: tenantId,
        unit_uuid: unitUuid,
        customer_user_id: customerUserId ?? null,

        order_number:
          dto.order_number ?? this.generateOrderNumber(),

        order_date: dto.order_date ?? new Date(),
        status: dto.status ?? 'DRAFT',
        total_amount:
          dto.total ?? dto.total_amount ?? 0,
        marketplace_fee_amount: Math.max(0, Number(marketplaceFeeAmount) || 0),
        dp_amount:
          dto.dp ?? dto.dp_amount ?? 0,

        customer_name:
          dto.customer?.name ??
          dto.customer_name ??
          null,
        customer_phone:
          dto.customer?.phone ??
          dto.customer_phone ??
          null,
        customer_email:
          dto.customer?.email ??
          dto.customer_email ??
          null,
        customer_address:
          dto.customer?.address ??
          dto.customer_address ??
          null,

        shipping_method: (dto as any).shipping_method ?? null,
        shipping_courier: (dto as any).shipping_courier ?? null,
        shipping_service: (dto as any).shipping_service ?? null,
        shipping_cost: (dto as any).shipping_cost ?? 0,
        shipping_status: (dto as any).shipping_status ?? 'UNSELECTED',

        pic_id:
          dto.pic?.id ??
          dto.pic_id ??
          null,
        pic_name:
          dto.pic?.name ??
          dto.pic_name ??
          null,
        pic_phone:
          dto.pic?.phone ??
          dto.pic_phone ??
          null,

        pickup_date: dto.pickup_date ?? null,
        pickup_time: dto.pickup_time ?? null,
        notes: dto.notes ?? null,

        payment_status:
          dto.payment_status ?? 'UNPAID',
        production_status:
          dto.production_status ?? 'QUEUE',

        tax_amount: dto.tax_amount ?? 0,
        service_amount: dto.service_amount ?? 0,
      });

      const savedOrder = await manager.save(Order, order);
      const savedItems: OrderItem[] = [];

      for (const itemDto of dto.items) {
        const isAssembled =
          itemDto.product_type === 'assembled' ||
          itemDto.assembled_id != null ||
          itemDto.product_id
            ?.toString()
            .startsWith('assembled-');

        let productId = itemDto.product_id ?? null;
        let assembledId = itemDto.assembled_id ?? null;

        if (
          isAssembled &&
          productId?.toString().startsWith('assembled-')
        ) {
          assembledId = productId
            .toString()
            .replace('assembled-', '');
          productId = null;
        }

        const quantity =
          itemDto.quantity ?? itemDto.qty ?? 1;
        const basePrice =
          itemDto.base_price ?? itemDto.price ?? 0;
        const totalPrice =
          itemDto.total_price ?? basePrice * quantity;

        const item = manager.create(OrderItem, {
          order_id: savedOrder.id,
          product_type: isAssembled
            ? 'assembled'
            : itemDto.product_type ?? 'product',
          product_id: productId,
          variant_id: isAssembled ? null : itemDto.variant_id ?? null,
          assembled_id: assembledId,
          name: itemDto.name,
          quantity,
          base_price: basePrice,
          total_price: totalPrice,
          tenant_id: tenantId,
          unit_uuid: unitUuid,
          meta_json:
            itemDto.meta_json ?? itemDto.meta ?? {},

          production_status:
            itemDto.production_status ?? 'pending',
          production_started_at:
            itemDto.production_started_at ?? null,
          production_finished_at:
            itemDto.production_finished_at ?? null,
          production_pic:
            itemDto.production_pic ?? null,
          qc_status: itemDto.qc_status ?? 'pending',
          qc_checked_at: itemDto.qc_checked_at ?? null,
          packing_status:
            itemDto.packing_status ?? 'pending',
          packed_at: itemDto.packed_at ?? null,
          delivered_at: itemDto.delivered_at ?? null,
          production_deadline:
            itemDto.production_deadline ?? null,
          production_notes:
            itemDto.production_notes ?? null,
          priority_level:
            itemDto.priority_level ?? 'normal',
        });

        const savedItem = await manager.save(OrderItem, item);
        savedItems.push(savedItem);

        const assembledSpec =
          (itemDto as any).assembled_spec ??
          (itemDto as any).assembled_specs;

        if (isAssembled && assembledSpec) {
          const spec = manager.create(
            OrderItemAssembledSpec,
            {
              order_item_id: savedItem.id,
              materials: Array.isArray(assembledSpec.materials)
                ? assembledSpec.materials.map((material: any) => ({
                    id: material?.id ?? null,
                    product_id: material?.product_id ?? null,
                    variant_id: material?.variant_id ?? null,
                    name: material?.name ?? null,
                    quantity: Number(material?.quantity ?? 0),
                    cost_per_unit: Number(
                      material?.cost_per_unit ?? 0,
                    ),
                    unit_name: material?.unit_name ?? null,
                  }))
                : [],
              overhead: assembledSpec.overhead ?? 0,
              labor: assembledSpec.labor ?? 0,
              profit: assembledSpec.profit ?? 0,
              subtotal_material:
                assembledSpec.subtotal_material ?? 0,
              total_price:
                assembledSpec.total_price ?? totalPrice,
              tenant_id: savedItem.tenant_id,
              unit_uuid: savedItem.unit_uuid,
            },
          );

          await manager.save(OrderItemAssembledSpec, spec);
        }
      }

      if (shippingQuote) {
        await manager.query(
          `INSERT INTO marketplace.assembled_shipping_quotes
            (order_id, destination_postal_code, status)
           VALUES ($1::uuid, NULLIF($2, ''), 'PENDING_SELLER')`,
          [savedOrder.id, String(shippingQuote.destination_postal_code ?? '').trim()],
        );
      }

      return this.findOne(savedOrder.id, manager);
    });

    if (customerUserId) {
      const orderUrl = `/dashboard/${unitUuid ?? tenantId}/pesanan-marketplace`;
      const notice = {
        title: (createdOrder as any).shipping_status === "QUOTE_PENDING" ? "Pesanan rakitan menunggu ongkir" : "Pesanan marketplace baru",
        message: (createdOrder as any).shipping_status === "QUOTE_PENDING"
          ? `Pesanan ${createdOrder.order_number} perlu dikonfirmasi ukuran paket dan ongkirnya sebelum pembeli dapat membayar.`
          : `Pesanan ${createdOrder.order_number} berhasil dibuat. Menunggu pembayaran.`,
        ref_id: createdOrder.id,
        ref_type: "order",
        url: orderUrl,
        ...(tenantId ? { tenant_id: tenantId } : {}),
      };
      await this.notifications.notifyUser(customerUserId, "transaksi", {
        ...notice,
        title: "Pesanan berhasil dibuat",
        message: (createdOrder as any).shipping_status === "QUOTE_PENDING"
          ? `Pesanan ${createdOrder.order_number} tersimpan. Penjual akan mengirim penawaran ongkir sebelum pembayaran.`
          : `Pesanan ${createdOrder.order_number} sudah dibuat dan menunggu pembayaran.`,
        url: "/profile/orders",
      });
      await this.notifications.notifyContextUsers(tenantId, unitUuid, "transaksi", notice, [customerUserId]);
    }

    return createdOrder;
  }

  //====================================================================
  // GET ALL ORDERS
  //====================================================================

  async findCustomerOrders(customerUserId: string) {
    const orders = await this.orderRepo.find({
      where: { customer_user_id: customerUserId },
      order: { created_at: 'DESC' },
      take: 50,
    });

    if (!orders.length) return [];

    const items = await this.orderItemRepo.find({
      where: { order_id: In(orders.map((order) => order.id)) },
    });
    const itemsByOrder = new Map<string, OrderItem[]>();
    for (const item of items) {
      const orderItems = itemsByOrder.get(item.order_id) ?? [];
      orderItems.push(item);
      itemsByOrder.set(item.order_id, orderItems);
    }

    const quoteRows = await this.dataSource.query(
      `SELECT order_id, status, courier, service, shipping_amount, packaging_amount,
              package_weight_kg, package_length_cm, package_width_cm, package_height_cm,
              estimated_min_days, estimated_max_days, offered_at, accepted_at
       FROM marketplace.assembled_shipping_quotes
       WHERE order_id = ANY($1::uuid[])`,
      [orders.map((order) => order.id)],
    );
    const quoteByOrder = new Map(quoteRows.map((row: any) => [String(row.order_id), row]));
    return orders.map((order) => ({
      ...order,
      shipping_quote: quoteByOrder.get(order.id) ?? null,
      items: itemsByOrder.get(order.id) ?? [],
    }));
  }

  async createMarketplaceShippingQuote(orderId: string, user: any, payload: {
    mode?: string; entity_id?: string; courier?: string; service?: string; amount?: number;
    package_weight_kg?: number; package_length_cm?: number; package_width_cm?: number; package_height_cm?: number;
    packaging_amount?: number; estimated_min_days?: number; estimated_max_days?: number;
  }) {
    const mode = String(payload.mode ?? '').toUpperCase();
    const entityId = String(payload.entity_id ?? '').trim();
    const courier = String(payload.courier ?? '').trim();
    const service = String(payload.service ?? '').trim();
    const amount = Number(payload.amount);
    const weight = Number(payload.package_weight_kg);
    const length = Number(payload.package_length_cm);
    const width = Number(payload.package_width_cm);
    const height = Number(payload.package_height_cm);
    const packagingAmount = Number(payload.packaging_amount ?? 0);
    const estimatedMinDays = Number(payload.estimated_min_days);
    const estimatedMaxDays = Number(payload.estimated_max_days);
    if (!orderId || !entityId || !['TENANT', 'UNIT'].includes(mode)) throw new BadRequestException('Konteks toko tidak valid.');
    if (!courier || courier.length > 50 || !service || service.length > 80 || !Number.isFinite(amount) || amount < 0) {
      throw new BadRequestException('Kurir, layanan, dan tarif ongkir wajib diisi dengan benar.');
    }
    if (![weight, length, width, height].every((value) => Number.isFinite(value) && value > 0)) {
      throw new BadRequestException('Berat dan ukuran paket harus lebih dari nol.');
    }
    if (!Number.isFinite(packagingAmount) || packagingAmount < 0) {
      throw new BadRequestException('Biaya kemasan tidak boleh kurang dari nol.');
    }
    if (!Number.isInteger(estimatedMinDays) || !Number.isInteger(estimatedMaxDays)
      || estimatedMinDays < 1 || estimatedMaxDays < estimatedMinDays || estimatedMaxDays > 365) {
      throw new BadRequestException('Estimasi pengiriman harus berupa rentang hari kerja yang valid.');
    }
    const tenantId = String(user?.tenant_id ?? user?.tenantId ?? '').trim();
    const companyId = String(user?.company_id ?? '').trim();
    if (mode === 'TENANT' && tenantId !== entityId) throw new ForbiddenException('Anda tidak memiliki akses ke toko ini.');
    if (mode === 'UNIT' && !companyId) throw new ForbiddenException('Akun perusahaan tidak ditemukan.');

    const result = await this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT o.id, o.order_number, o.customer_user_id, o.tenant_id, o.unit_uuid, o.total_amount,
                o.shipping_status, o.payment_status
         FROM inventory.orders o
         WHERE o.id = $1::uuid AND o.customer_user_id IS NOT NULL
           AND (($2::varchar = 'TENANT' AND o.tenant_id = $3::uuid AND o.unit_uuid IS NULL)
             OR ($2::varchar = 'UNIT' AND o.unit_uuid = $3::uuid AND o.tenant_id IS NULL
                 AND EXISTS (SELECT 1 FROM companies.company_units cu WHERE cu.unit_uuid = o.unit_uuid AND cu.company_id = $4::uuid)))
         FOR UPDATE OF o`, [orderId, mode, entityId, companyId || null]);
      const order = rows[0];
      if (!order) throw new NotFoundException('Pesanan marketplace tidak ditemukan pada toko/unit ini.');
      const assembled = await manager.query(
        `SELECT 1 FROM inventory.order_items WHERE order_id = $1::uuid AND product_type = 'assembled' LIMIT 1`, [orderId]);
      if (!assembled.length) throw new BadRequestException('Penawaran ongkir khusus produk rakitan.');
      if (!['QUOTE_PENDING', 'QUOTE_OFFERED'].includes(String(order.shipping_status ?? '').toUpperCase())) {
        throw new BadRequestException('Penawaran ongkir tidak dapat diubah pada status pesanan saat ini.');
      }
      await manager.query(
        `INSERT INTO marketplace.assembled_shipping_quotes
          (order_id, status, courier, service, shipping_amount, packaging_amount, package_weight_kg,
           package_length_cm, package_width_cm, package_height_cm, estimated_min_days, estimated_max_days,
           offered_at, created_by_user_id)
         VALUES ($1::uuid, 'OFFERED', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), $12::uuid)
         ON CONFLICT (order_id) DO UPDATE SET status = 'OFFERED', courier = EXCLUDED.courier,
           service = EXCLUDED.service, shipping_amount = EXCLUDED.shipping_amount,
           packaging_amount = EXCLUDED.packaging_amount,
           package_weight_kg = EXCLUDED.package_weight_kg, package_length_cm = EXCLUDED.package_length_cm,
           package_width_cm = EXCLUDED.package_width_cm, package_height_cm = EXCLUDED.package_height_cm,
           estimated_min_days = EXCLUDED.estimated_min_days, estimated_max_days = EXCLUDED.estimated_max_days,
           offered_at = NOW(), accepted_at = NULL, created_by_user_id = EXCLUDED.created_by_user_id,
           updated_at = NOW()`,
        [orderId, courier, service, amount, packagingAmount, weight, length, width, height,
          estimatedMinDays, estimatedMaxDays, user?.id ?? null]);
      await manager.query(
        `UPDATE marketplace.payment_sessions SET status = 'EXPIRED', updated_at = NOW()
         WHERE status = 'PENDING' AND order_ids && ARRAY[$1::uuid]`, [orderId]);
      const updated = await manager.query(
        `UPDATE inventory.orders SET shipping_method = 'COURIER', shipping_courier = $2,
           shipping_service = $3, shipping_cost = $4::numeric + $5::numeric, shipping_status = 'QUOTE_OFFERED',
           status = 'WAITING_SELLER_SHIPPING_QUOTE', payment_status = 'UNPAID', updated_at = NOW()
         WHERE id = $1::uuid RETURNING id, total_amount, order_number, customer_user_id, tenant_id, unit_uuid`,
        [orderId, courier, service, amount, packagingAmount]);
      const quoteRows = await manager.query(
        `SELECT status, courier, service, shipping_amount, packaging_amount, package_weight_kg,
                package_length_cm, package_width_cm, package_height_cm, estimated_min_days,
                estimated_max_days, offered_at, accepted_at
         FROM marketplace.assembled_shipping_quotes WHERE order_id = $1::uuid`, [orderId]);
      return { ...updated[0], shipping_quote: quoteRows[0] ?? null };
    });
    const quoteTotal = amount + packagingAmount;
    await this.notifications.notifyUser(result.customer_user_id, 'transaksi', {
      title: 'Penawaran ongkir tersedia',
      message: `Penjual mengirim ongkir ${courier} ${service} dengan total Rp ${Math.round(quoteTotal).toLocaleString('id-ID')}${packagingAmount > 0 ? ` (termasuk kemasan Rp ${Math.round(packagingAmount).toLocaleString('id-ID')})` : ''} untuk pesanan ${result.order_number}. Estimasi ${estimatedMinDays}-${estimatedMaxDays} hari kerja setelah diserahkan ke kurir. Tinjau dan setujui sebelum membayar.`,
      ref_id: orderId, ref_type: 'order', url: '/profile/orders',
      ...(result.tenant_id ? { tenant_id: result.tenant_id } : {}),
    });
    return result;
  }

  async acceptMarketplaceShippingQuote(orderId: string, customerUserId: string) {
    const result = await this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT id, order_number, customer_user_id, tenant_id, unit_uuid, total_amount, payment_status, shipping_status
         FROM inventory.orders WHERE id = $1::uuid AND customer_user_id = $2::uuid FOR UPDATE`, [orderId, customerUserId]);
      const order = rows[0];
      if (!order) throw new NotFoundException('Pesanan tidak ditemukan.');
      if (!['UNPAID', 'PENDING'].includes(String(order.payment_status ?? '').toUpperCase())) throw new BadRequestException('Pesanan sudah memiliki status pembayaran.');
      const quote = await manager.query(
        `SELECT status, courier, service, shipping_amount, packaging_amount FROM marketplace.assembled_shipping_quotes
         WHERE order_id = $1::uuid AND status IN ('OFFERED', 'ACCEPTED') FOR UPDATE`, [orderId]);
      if (!quote[0]) throw new BadRequestException('Penjual belum mengirim penawaran ongkir.');
      if (String(quote[0].status).toUpperCase() === 'ACCEPTED') return { ...order, already_accepted: true };
      await manager.query(`UPDATE marketplace.assembled_shipping_quotes SET status = 'ACCEPTED', accepted_at = NOW(), updated_at = NOW() WHERE order_id = $1::uuid`, [orderId]);
      const updated = await manager.query(
        `UPDATE inventory.orders SET shipping_status = 'PENDING', status = 'WAITING_PAYMENT',
           total_amount = COALESCE((SELECT SUM(oi.total_price) FROM inventory.order_items oi WHERE oi.order_id = $1::uuid), 0) + $2::numeric + $3::numeric,
           updated_at = NOW() WHERE id = $1::uuid
         RETURNING id, order_number, customer_user_id, tenant_id, unit_uuid, total_amount, shipping_status`,
        [orderId, quote[0].shipping_amount, quote[0].packaging_amount ?? 0]);
      return { ...updated[0], quote: quote[0] };
    });
    if (!result.already_accepted) {
      await this.notifications.notifyContextUsers(result.tenant_id ?? null, result.unit_uuid ?? null, 'transaksi', {
        title: 'Pembeli menyetujui ongkir',
        message: `Pembeli menyetujui ongkir untuk pesanan ${result.order_number}. Pesanan menunggu pembayaran.`,
        ref_id: orderId, ref_type: 'order', url: `/dashboard/${result.unit_uuid ?? result.tenant_id}/pesanan-marketplace`,
      }, [customerUserId]);
    }
    return result;
  }

  async cancelMarketplaceOrder(orderId: string, customerUserId: string) {
    const result = await this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT id, order_number, customer_user_id, tenant_id, unit_uuid, status,
                payment_status, shipping_status
         FROM inventory.orders
         WHERE id = $1::uuid AND customer_user_id = $2::uuid
         FOR UPDATE`,
        [orderId, customerUserId],
      );
      const order = rows[0];
      if (!order) throw new NotFoundException('Pesanan tidak ditemukan.');

      const orderStatus = String(order.status ?? '').toUpperCase();
      const paymentStatus = String(order.payment_status ?? '').toUpperCase();
      if (['PAID', 'SETTLED', 'SUCCESS'].includes(paymentStatus)) {
        throw new BadRequestException('Pesanan yang sudah dibayar tidak dapat dibatalkan dari alur ini. Hubungi penjual untuk proses pembatalan atau pengembalian dana.');
      }
      if (['CANCELLED', 'CANCELED', 'COMPLETED', 'DONE', 'SHIPPED', 'DELIVERED', 'PROCESSING'].includes(orderStatus)) {
        throw new BadRequestException('Pesanan sudah diproses atau tidak lagi dapat dibatalkan.');
      }

      const quoteRows = await manager.query(
        `SELECT status
         FROM marketplace.assembled_shipping_quotes
         WHERE order_id = $1::uuid
         FOR UPDATE`,
        [orderId],
      );
      const quoteStatus = String(quoteRows[0]?.status ?? '').toUpperCase();
      const shippingStatus = String(order.shipping_status ?? '').toUpperCase();
      if (!['PENDING_SELLER', 'OFFERED'].includes(quoteStatus)
        || !['QUOTE_PENDING', 'QUOTE_OFFERED'].includes(shippingStatus)
        || orderStatus !== 'WAITING_SELLER_SHIPPING_QUOTE') {
        throw new BadRequestException('Pesanan hanya dapat dibatalkan sebelum Anda menyetujui penawaran ongkir.');
      }
      if (!['UNPAID', 'PENDING'].includes(paymentStatus)) {
        throw new BadRequestException('Status pembayaran pesanan tidak memungkinkan pembatalan ini.');
      }

      await manager.query(
        `UPDATE marketplace.assembled_shipping_quotes
         SET status = 'CANCELLED', updated_at = NOW()
         WHERE order_id = $1::uuid`,
        [orderId],
      );
      const updated = await manager.query(
        `UPDATE inventory.orders
         SET status = 'CANCELLED', shipping_status = 'CANCELLED', updated_at = NOW()
         WHERE id = $1::uuid AND customer_user_id = $2::uuid
         RETURNING id, order_number, customer_user_id, tenant_id, unit_uuid, status,
                   payment_status, shipping_status, updated_at`,
        [orderId, customerUserId],
      );
      return updated[0];
    });

    const notification = {
      title: 'Pesanan dibatalkan oleh pembeli',
      message: `Pembeli membatalkan pesanan ${result.order_number} sebelum pembayaran.`,
      ref_id: orderId,
      ref_type: 'order',
      url: `/dashboard/${result.unit_uuid ?? result.tenant_id}/pesanan-marketplace`,
      ...(result.tenant_id ? { tenant_id: result.tenant_id } : {}),
    };
    await this.notifications.notifyContextUsers(result.tenant_id ?? null, result.unit_uuid ?? null, 'transaksi', notification, [customerUserId]);
    await this.notifications.notifyUser(customerUserId, 'transaksi', {
      title: 'Pesanan berhasil dibatalkan',
      message: `Pesanan ${result.order_number} dibatalkan. Catatan pesanan tetap tersedia di riwayat Anda.`,
      ref_id: orderId,
      ref_type: 'order',
      url: '/profile/orders',
      ...(result.tenant_id ? { tenant_id: result.tenant_id } : {}),
    });
    return result;
  }

  async getMarketplaceShippingActionCount(user: any, tenantId?: string, unitUuid?: string) {
    const authenticatedTenantId = String(user?.tenant_id ?? user?.tenantId ?? '').trim();
    const companyId = String(user?.company_id ?? '').trim();
    if (tenantId) {
      if (tenantId !== authenticatedTenantId) throw new ForbiddenException('Anda tidak memiliki akses ke toko ini.');
      const rows = await this.dataSource.query(`SELECT COUNT(*)::int AS count FROM inventory.orders WHERE tenant_id = $1::uuid AND unit_uuid IS NULL AND customer_user_id IS NOT NULL AND UPPER(COALESCE(shipping_status,'')) = 'QUOTE_PENDING'`, [tenantId]);
      return { count: Number(rows[0]?.count ?? 0) };
    }
    if (unitUuid && companyId) {
      const rows = await this.dataSource.query(
        `SELECT COUNT(*)::int AS count FROM inventory.orders o
         WHERE o.unit_uuid = $1::uuid AND o.tenant_id IS NULL AND o.customer_user_id IS NOT NULL
           AND UPPER(COALESCE(o.shipping_status,'')) = 'QUOTE_PENDING'
           AND EXISTS (SELECT 1 FROM companies.company_units cu WHERE cu.unit_uuid = o.unit_uuid AND cu.company_id = $2::uuid)`, [unitUuid, companyId]);
      return { count: Number(rows[0]?.count ?? 0) };
    }
    throw new ForbiddenException('Konteks toko/unit tidak valid.');
  }

  /**
   * Seller-side marketplace shipment updates. The authenticated account must
   * own the tenant or company context; callers cannot update a different
   * seller's order by changing the submitted context ID.
   */
  async updateMarketplaceShipping(
    orderId: string,
    user: any,
    payload: { mode?: string; entity_id?: string; courier?: string; service?: string; tracking_number?: string; status?: string },
  ) {
    const mode = String(payload.mode ?? '').trim().toUpperCase();
    const entityId = String(payload.entity_id ?? '').trim();
    const courier = String(payload.courier ?? '').trim();
    const service = String(payload.service ?? '').trim();
    const trackingNumber = String(payload.tracking_number ?? '').trim();
    const nextShippingStatus = String(payload.status ?? '').trim().toUpperCase();

    if (!orderId || !entityId || !['TENANT', 'UNIT'].includes(mode)) {
      throw new BadRequestException('Konteks penjual tidak valid.');
    }
    if (!courier || courier.length > 50 || !trackingNumber || trackingNumber.length > 100) {
      throw new BadRequestException('Nama kurir dan nomor resi wajib diisi (maksimal 100 karakter untuk resi).');
    }
    if (service.length > 80) throw new BadRequestException('Layanan kurir maksimal 80 karakter.');
    if (!['SHIPPED', 'IN_TRANSIT'].includes(nextShippingStatus)) {
      throw new BadRequestException('Status pengiriman hanya dapat diperbarui menjadi Dikirim atau Dalam Perjalanan.');
    }

    const authenticatedTenantId = String(user?.tenant_id ?? user?.tenantId ?? '').trim();
    const authenticatedCompanyId = String(user?.company_id ?? '').trim();
    if (mode === 'TENANT' && (!authenticatedTenantId || authenticatedTenantId !== entityId)) {
      throw new ForbiddenException('Anda tidak memiliki akses ke toko ini.');
    }
    if (mode === 'UNIT' && !authenticatedCompanyId) {
      throw new ForbiddenException('Akun perusahaan tidak ditemukan.');
    }

    const result = await this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT id, tenant_id, unit_uuid, company_id, customer_user_id, order_number,
                payment_status, shipping_status, shipping_tracking_number
         FROM inventory.orders
         WHERE id = $1::uuid
           AND customer_user_id IS NOT NULL
           AND (($2 = 'TENANT' AND tenant_id = $3::uuid AND unit_uuid IS NULL)
             OR ($2 = 'UNIT' AND unit_uuid = $3::uuid AND tenant_id IS NULL
                 AND EXISTS (SELECT 1 FROM companies.company_units cu WHERE cu.unit_uuid = inventory.orders.unit_uuid AND cu.company_id = $4::uuid)))
         FOR UPDATE`,
        [orderId, mode, entityId, authenticatedCompanyId || null],
      );
      const order = rows[0];
      if (!order) throw new NotFoundException('Pesanan marketplace tidak ditemukan pada toko/unit ini.');
      if (!['PAID', 'SETTLED', 'SUCCESS'].includes(String(order.payment_status ?? '').toUpperCase())) {
        throw new BadRequestException('Pengiriman baru dapat diproses setelah pembayaran dikonfirmasi.');
      }

      const unfinishedAssembled = await manager.query(
        `SELECT COUNT(*)::int AS count
         FROM inventory.order_items
         WHERE order_id = $1::uuid
           AND product_type = 'assembled'
           AND LOWER(COALESCE(production_status, 'pending')) NOT IN ('done', 'complete', 'completed', 'finished')`,
        [orderId],
      );
      if (Number(unfinishedAssembled[0]?.count ?? 0) > 0) {
        throw new BadRequestException(
          'Pesanan belum dapat dikirim. Selesaikan produksi, QC, dan pengemasan produk assembled terlebih dahulu.',
        );
      }

      const current = String(order.shipping_status ?? 'UNSELECTED').toUpperCase();
      let allowed: string[] = [];
      if (current === 'PENDING' || current === 'UNSELECTED') allowed = ['SHIPPED'];
      else if (current === 'SHIPPED') allowed = ['SHIPPED', 'IN_TRANSIT'];
      else if (['BOOKED', 'PICKED_UP', 'IN_TRANSIT'].includes(current)) allowed = ['IN_TRANSIT'];
      if (!allowed.includes(nextShippingStatus)) {
        throw new BadRequestException('Status pengiriman tidak dapat diubah mundur atau ditandai selesai oleh penjual.');
      }

      const updated = await manager.query(
        `UPDATE inventory.orders
         SET shipping_method = 'COURIER', shipping_courier = $2, shipping_service = NULLIF($3, ''),
             shipping_tracking_number = $4, shipping_status = $5::varchar,
             status = CASE WHEN $5::varchar = 'SHIPPED' AND UPPER(status) IN ('WAITING_PAYMENT', 'PAID', 'CONFIRMED', 'PROCESSING') THEN 'SHIPPED' ELSE status END,
             updated_at = NOW()
         WHERE id = $1::uuid
         RETURNING id, tenant_id, unit_uuid, customer_user_id, order_number, payment_status,
                   status, shipping_method, shipping_courier, shipping_service,
                   shipping_tracking_number, shipping_status, shipping_cost, updated_at`,
        [orderId, courier, service, trackingNumber, nextShippingStatus],
      );
      return updated[0];
    });

    await this.notifications.notifyUser(result.customer_user_id, 'transaksi', {
      title: 'Informasi pengiriman diperbarui',
      message: `Pesanan ${result.order_number} ${nextShippingStatus === 'SHIPPED' ? 'sudah dikirim' : 'sedang dalam perjalanan'}. Resi: ${trackingNumber}.`,
      ref_id: result.id,
      ref_type: 'order',
      url: '/profile/orders',
      ...(result.tenant_id ? { tenant_id: result.tenant_id } : {}),
    });
    return result;
  }

  /** Buyer receipt confirmation is the release point for seller settlement. */
  async confirmMarketplaceDelivery(orderId: string, customerUserId: string) {
    if (!customerUserId) throw new ForbiddenException('Akun pembeli tidak ditemukan.');
    const result = await this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT id, tenant_id, unit_uuid, customer_user_id, order_number, payment_status, shipping_status
         FROM inventory.orders
         WHERE id = $1::uuid AND customer_user_id = $2::uuid
         FOR UPDATE`,
        [orderId, customerUserId],
      );
      const order = rows[0];
      if (!order) throw new NotFoundException('Pesanan tidak ditemukan.');
      if (!['PAID', 'SETTLED', 'SUCCESS'].includes(String(order.payment_status ?? '').toUpperCase())) {
        throw new BadRequestException('Pesanan belum dibayar.');
      }
      if (!['SHIPPED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED'].includes(String(order.shipping_status ?? '').toUpperCase())) {
        throw new BadRequestException('Pesanan belum berstatus dikirim.');
      }
      if (String(order.shipping_status).toUpperCase() === 'DELIVERED') {
        return { ...order, status: 'COMPLETED', shipping_status: 'DELIVERED', already_confirmed: true };
      }
      const updated = await manager.query(
        `UPDATE inventory.orders
         SET shipping_status = 'DELIVERED', status = 'COMPLETED', updated_at = NOW()
         WHERE id = $1::uuid AND customer_user_id = $2::uuid
         RETURNING id, tenant_id, unit_uuid, customer_user_id, order_number, payment_status,
                   status, shipping_status, shipping_courier, shipping_service,
                   shipping_tracking_number, shipping_cost, updated_at`,
        [orderId, customerUserId],
      );
      return updated[0];
    });

    if (!result.already_confirmed && (result.tenant_id || result.unit_uuid)) {
      await this.notifications.notifyContextUsers(result.tenant_id ?? null, result.unit_uuid ?? null, 'transaksi', {
        title: 'Pesanan telah diterima pembeli',
        message: `Pembeli mengonfirmasi pesanan ${result.order_number} telah diterima. Pesanan kini masuk ke rekap pembayaran penjual.`,
        ref_id: result.id,
        ref_type: 'order',
        url: `/dashboard/${result.unit_uuid ?? result.tenant_id}/pesanan-marketplace`,
        ...(result.tenant_id ? { tenant_id: result.tenant_id } : {}),
      }, [customerUserId]);
    }
    return result;
  }

  async findAll(
    tenantId?: string | null,
    unitUuid?: string | null,
    source?: 'marketplace' | 'dashboard' | 'production',
  ) {
    this.validateOwnership(tenantId, unitUuid);

    const qb = this.orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect(
        OrderItem,
        'item',
        'item.order_id = order.id',
      )
      .where(
        tenantId
          ? 'order.tenant_id = :tenantId'
          : 'order.unit_uuid = :unitUuid',
        tenantId ? { tenantId } : { unitUuid },
      )
      .andWhere(
        tenantId
          ? 'order.unit_uuid IS NULL'
          : 'order.tenant_id IS NULL',
      );

    if (source === 'marketplace') {
      qb.andWhere('order.customer_user_id IS NOT NULL');
    } else if (source === 'dashboard') {
      qb.andWhere('order.customer_user_id IS NULL');
    } else if (source === 'production') {
      qb.andWhere("item.product_type = 'assembled'")
        .andWhere("UPPER(order.payment_status) IN ('DP', 'PAID', 'SETTLED', 'SUCCESS')")
        .andWhere("COALESCE(UPPER(order.status), '') NOT IN ('CANCELLED', 'CANCELED', 'VOID', 'FAILED')");
    }

    qb.orderBy('order.created_at', 'DESC');

    const rows = await qb.getRawMany();
    const orders = new Map<string, any>();

    for (const row of rows) {
      if (!orders.has(row.order_id)) {
        orders.set(row.order_id, {
          id: row.order_id,
          tenant_id: row.order_tenant_id,
          unit_uuid: row.order_unit_uuid,
          customer_user_id: row.order_customer_user_id ?? null,
          source: row.order_customer_user_id === null ? 'dashboard' : row.order_customer_user_id != null ? 'marketplace' : null,
          order_number: row.order_order_number,
          order_date: row.order_order_date,
          status: row.order_status,
          total_amount: Number(row.order_total_amount ?? 0),
          dp_amount: Number(row.order_dp_amount ?? 0),
          customer_name: row.order_customer_name,
          customer_phone: row.order_customer_phone,
          customer_email: row.order_customer_email,
          customer_address: row.order_customer_address,
          shipping_method: row.order_shipping_method,
          shipping_courier: row.order_shipping_courier,
          shipping_service: row.order_shipping_service,
          shipping_cost: row.order_shipping_cost == null ? null : Number(row.order_shipping_cost),
          shipping_tracking_number: row.order_shipping_tracking_number,
          shipping_status: row.order_shipping_status,
          pic_id: row.order_pic_id,
          pic_name: row.order_pic_name,
          pickup_date: row.order_pickup_date,
          pickup_time: row.order_pickup_time,
          notes: row.order_notes,
          payment_status: row.order_payment_status,
          production_status: row.order_production_status,
          pic_phone: row.order_pic_phone,
          tax_amount: Number(row.order_tax_amount ?? 0),
          service_amount: Number(row.order_service_amount ?? 0),
          created_at: row.order_created_at,
          updated_at: row.order_updated_at,
          items: [],
        });
      }

      if (row.item_id) {
        orders.get(row.order_id).items.push({
          id: row.item_id,
          order_id: row.item_order_id,
          product_type: row.item_product_type,
          product_id: row.item_product_id,
          variant_id: row.item_variant_id,
          assembled_id: row.item_assembled_id,
          name: row.item_name,
          quantity: Number(row.item_quantity ?? 0),
          base_price: Number(row.item_base_price ?? 0),
          total_price: Number(row.item_total_price ?? 0),
          tenant_id: row.item_tenant_id,
          unit_uuid: row.item_unit_uuid,
          meta_json: row.item_meta_json,
          production_status: row.item_production_status,
          production_started_at: row.item_production_started_at,
          production_finished_at: row.item_production_finished_at,
          production_pic: row.item_production_pic,
          production_deadline: row.item_production_deadline,
          production_notes: row.item_production_notes,
          qc_status: row.item_qc_status,
          qc_checked_at: row.item_qc_checked_at,
          packing_status: row.item_packing_status,
          packed_at: row.item_packed_at,
          delivered_at: row.item_delivered_at,
          priority_level: row.item_priority_level,
        });
      }
    }

    return Array.from(orders.values());
  }

  //====================================================================
  // GET ONE ORDER
  //====================================================================

  async findOne(
    id: string,
    manager?: any,
  ) {
    const orderRepository = manager
      ? manager.getRepository(Order)
      : this.orderRepo;

    const itemRepository = manager
      ? manager.getRepository(OrderItem)
      : this.orderItemRepo;

    const specRepository = manager
      ? manager.getRepository(OrderItemAssembledSpec)
      : this.assembledSpecRepo;

    const order = await orderRepository.findOne({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order tidak ditemukan.');
    }

    const items = await itemRepository.find({
      where: { order_id: id },
    });

    const itemsWithSpecs = await Promise.all(
      items.map(async (item) => {
        const spec = await specRepository.findOne({
          where: { order_item_id: item.id },
        });

        return {
          ...item,
          assembled_spec: spec ?? null,
        };
      }),
    );

    const quoteQuery = `SELECT status, courier, service, shipping_amount, packaging_amount,
                               package_weight_kg, package_length_cm, package_width_cm, package_height_cm,
                               estimated_min_days, estimated_max_days, offered_at, accepted_at
                        FROM marketplace.assembled_shipping_quotes WHERE order_id = $1::uuid`;
    const quoteRows = manager
      ? await manager.query(quoteQuery, [id])
      : await this.dataSource.query(quoteQuery, [id]);

    return {
      ...order,
      items: itemsWithSpecs,
      shipping_quote: quoteRows[0] ?? null,
    };
  }

  //====================================================================
  // WAITING PAYMENT / KASIR
  //====================================================================

  async findWaitingKasir(
    tenantId?: string | null,
    unitUuid?: string | null,
  ) {
    this.validateOwnership(tenantId, unitUuid);

    const where: any = {
      status: 'WAITING_PAYMENT',
    };

    if (tenantId) {
      where.tenant_id = tenantId;
      where.unit_uuid = null;
    } else {
      where.unit_uuid = unitUuid;
      where.tenant_id = null;
    }

    return this.orderRepo.find({
      where,
      order: { created_at: 'DESC' },
    });
  }

  //====================================================================
  // SEND TO KASIR
  //====================================================================

  async sendToKasir(id: string) {
    const order = await this.orderRepo.findOne({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order tidak ditemukan.');
    }

    order.status = 'WAITING_PAYMENT';
    order.updated_at = new Date();

    return this.orderRepo.save(order);
  }

  //====================================================================
  // UPDATE ORDER
  //====================================================================

  async updateOrder(
    id: string,
    dto: UpdateOrderDto,
  ) {
    const order = await this.orderRepo.findOne({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order tidak ditemukan.');
    }

    if (order.customer_user_id) {
      const requestedStatus = String(dto.status ?? '').trim().toUpperCase();
      if (['DELIVERED', 'COMPLETED', 'COMPLETE', 'DONE'].includes(requestedStatus)) {
        throw new BadRequestException('Pesanan marketplace hanya dapat diselesaikan setelah pembeli mengonfirmasi barang diterima.');
      }
      if (dto.payment_status !== undefined) {
        throw new BadRequestException('Status pembayaran pesanan marketplace dikelola oleh proses pembayaran.');
      }
      if ((dto.tenant_id !== undefined && dto.tenant_id !== order.tenant_id)
        || (dto.unit_uuid !== undefined && dto.unit_uuid !== order.unit_uuid)) {
        throw new BadRequestException('Konteks kepemilikan pesanan marketplace tidak dapat diubah.');
      }
    }

    const tenantId =
      dto.tenant_id !== undefined
        ? dto.tenant_id
        : order.tenant_id;

    const unitUuid =
      dto.unit_uuid !== undefined
        ? dto.unit_uuid
        : order.unit_uuid;

    this.validateOwnership(tenantId, unitUuid);

    const previousStatus = order.status;
    const previousPaymentStatus = order.payment_status;

    Object.assign(order, {
      tenant_id: tenantId ?? null,
      unit_uuid: unitUuid ?? null,
      status: dto.status ?? order.status,
      total_amount:
        dto.total ?? dto.total_amount ?? order.total_amount,
      dp_amount:
        dto.dp ?? dto.dp_amount ?? order.dp_amount,
      customer_name:
        dto.customer?.name ??
        dto.customer_name ??
        order.customer_name,
      customer_phone:
        dto.customer?.phone ??
        dto.customer_phone ??
        order.customer_phone,
      customer_email:
        dto.customer?.email ??
        dto.customer_email ??
        order.customer_email,
      customer_address:
        dto.customer?.address ??
        dto.customer_address ??
        order.customer_address,
      pic_id:
        dto.pic?.id ??
        dto.pic_id ??
        order.pic_id,
      pic_name:
        dto.pic?.name ??
        dto.pic_name ??
        order.pic_name,
      pickup_date: dto.pickup_date ?? order.pickup_date,
      pickup_time: dto.pickup_time ?? order.pickup_time,
      notes: dto.notes ?? order.notes,
      payment_status:
        dto.payment_status ?? order.payment_status,
      production_status:
        dto.production_status ?? order.production_status,
      pic_phone:
        dto.pic?.phone ??
        dto.pic_phone ??
        order.pic_phone,
      tax_amount: dto.tax_amount ?? order.tax_amount,
      service_amount:
        dto.service_amount ?? order.service_amount,
      updated_at: new Date(),
    });

    const savedOrder = await this.orderRepo.save(order);
    if (savedOrder.customer_user_id && previousStatus !== savedOrder.status) {
      await this.notifications.notifyUser(savedOrder.customer_user_id, "transaksi", {
        title: "Status pesanan diperbarui",
        message: `Pesanan ${savedOrder.order_number} sekarang berstatus ${String(savedOrder.status).replace(/_/g, " ").toLowerCase()}.`,
        ref_id: savedOrder.id,
        ref_type: "order",
        url: "/profile/orders",
        ...(savedOrder.tenant_id ? { tenant_id: savedOrder.tenant_id } : {}),
      });
    }
    if (savedOrder.customer_user_id && previousPaymentStatus !== savedOrder.payment_status) {
      await this.notifications.notifyUser(savedOrder.customer_user_id, "transaksi", {
        title: "Status pembayaran diperbarui",
        message: `Pembayaran pesanan ${savedOrder.order_number} sekarang ${String(savedOrder.payment_status).toLowerCase()}.`,
        ref_id: savedOrder.id,
        ref_type: "order",
        url: "/profile/orders",
        ...(savedOrder.tenant_id ? { tenant_id: savedOrder.tenant_id } : {}),
      });
    }
    return savedOrder;
  }

  //====================================================================
  // UPDATE PRODUCTION STATUS ON ORDER ITEM
  //====================================================================

  async updateProductionItemStatus(
    itemId: string,
    status: string,
    tenantId?: string,
    unitUuid?: string,
  ) {
    this.validateOwnership(tenantId, unitUuid);

    const allowedStatuses = [
      'queue',
      'process',
      'qc',
      'packing',
      'done',
    ];

    if (!allowedStatuses.includes(status)) {
      throw new BadRequestException(
        'Status produksi tidak valid.',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT oi.id, oi.product_type, oi.production_status,
                o.payment_status, o.status AS order_status,
                oi.tenant_id, oi.unit_uuid
         FROM inventory.order_items oi
         JOIN inventory.orders o ON o.id = oi.order_id
         WHERE oi.id = $1::uuid
         FOR UPDATE OF oi, o`,
        [itemId],
      );
      const item = rows[0];

      if (!item) {
        throw new NotFoundException('Item pesanan tidak ditemukan.');
      }

      const belongsToScope = tenantId
        ? item.tenant_id === tenantId && item.unit_uuid == null
        : item.unit_uuid === unitUuid && item.tenant_id == null;

      if (!belongsToScope) {
        throw new NotFoundException('Item pesanan tidak ditemukan.');
      }
      if (item.product_type !== 'assembled') {
        throw new BadRequestException(
          'Tahapan produksi hanya berlaku untuk produk assembled.',
        );
      }
      if (!['DP', 'PAID', 'SETTLED', 'SUCCESS'].includes(String(item.payment_status ?? '').toUpperCase())) {
        throw new BadRequestException(
          'Produksi dapat dimulai setelah pembayaran atau DP dikonfirmasi.',
        );
      }
      if (['CANCELLED', 'CANCELED', 'VOID', 'FAILED'].includes(String(item.order_status ?? '').toUpperCase())) {
        throw new BadRequestException('Pesanan yang dibatalkan tidak dapat diproses.');
      }

      const current = String(item.production_status ?? 'queue').toLowerCase();
      const normalizedCurrent = current === 'pending' ? 'queue' : current;
      const nextStatus: Record<string, string> = {
        queue: 'process',
        process: 'qc',
        qc: 'packing',
        packing: 'done',
      };

      if (status !== normalizedCurrent && nextStatus[normalizedCurrent] !== status) {
        throw new BadRequestException(
          'Tahapan produksi harus dilanjutkan secara berurutan.',
        );
      }

      const updated = await manager.query(
        `UPDATE inventory.order_items
         SET production_status = $2::varchar,
             production_started_at = CASE
               WHEN $2::varchar = 'process' THEN COALESCE(production_started_at, NOW())
               ELSE production_started_at
             END,
             qc_status = CASE
               WHEN $2::varchar = 'qc' THEN 'checking'
               WHEN $2::varchar IN ('packing', 'done') THEN 'passed'
               ELSE qc_status
             END,
             qc_checked_at = CASE
               WHEN $2::varchar IN ('qc', 'packing', 'done') THEN COALESCE(qc_checked_at, NOW())
               ELSE qc_checked_at
             END,
             packing_status = CASE
               WHEN $2::varchar = 'packing' THEN 'packing'
               WHEN $2::varchar = 'done' THEN 'packed'
               ELSE packing_status
             END,
             packed_at = CASE
               WHEN $2::varchar = 'done' THEN COALESCE(packed_at, NOW())
               ELSE packed_at
             END,
             production_finished_at = CASE
               WHEN $2::varchar = 'done' THEN COALESCE(production_finished_at, NOW())
               ELSE production_finished_at
             END,
             updated_at = NOW()
         WHERE id = $1::uuid
         RETURNING *`,
        [itemId, status],
      );

      return updated[0];
    });
  }

  //====================================================================
  // DELETE ORDER
  //====================================================================

  async remove(id: string) {
    const order = await this.orderRepo.findOne({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order tidak ditemukan.');
    }

    await this.orderRepo.remove(order);

    return {
      success: true,
      message: 'Order berhasil dihapus.',
    };
  }
}
