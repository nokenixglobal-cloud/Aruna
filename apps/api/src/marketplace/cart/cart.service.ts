//==============================================
// apps\api\src\marketplace\cart\cart.service.ts
//==============================================

import { BadRequestException, ForbiddenException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { Pool } from "pg";
import { Cart } from "./entities/cart.entity";
import { CartItem } from "./entities/cart-item.entity";
import { AddToCartDto } from "./dto/add-to-cart.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";
import { ProductEntity } from "../../productions/products/entities/product.entity";
import { ProductVariantEntity } from "../../productions/products/entities/product-variant.entity";
import { OrdersService } from "../../modules/inventory/order/orders.service";
import { AssembledProductsService } from "../../modules/assembled-products/services/assembled-products.service";
import { MarketplaceFeesService } from "../marketplace-fees/marketplace-fees.service";

@Injectable()
export class CartService {
  private readonly shippingRateCache = new Map<string, { expiresAt: number; rates: any[]; services: any[] }>();
  private courierCatalogCache: { expiresAt: number; couriers: any[] } | null = null;
  constructor(
    @InjectRepository(Cart) private cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private itemRepo: Repository<CartItem>,
    @InjectRepository(ProductEntity) private productRepo: Repository<ProductEntity>,
    @InjectRepository(ProductVariantEntity) private variantRepo: Repository<ProductVariantEntity>,
    @Inject("PG_POOL") private readonly pool: Pool,
    private readonly ordersService: OrdersService,
    private readonly assembledProductsService: AssembledProductsService,
    private readonly marketplaceFeesService: MarketplaceFeesService,
  ) {}

  async estimateMarketplaceFee(userId: string, dto: { cart_id?: string; item_ids?: string[] }) {
    const cart = await this.getActiveCart(userId, dto.cart_id);
    if (!cart?.items?.length) throw new BadRequestException("Keranjang kosong.");
    const selectedIds = Array.isArray(dto.item_ids) ? new Set(dto.item_ids) : null;
    const selected = selectedIds ? cart.items.filter((item) => selectedIds.has(item.id)) : cart.items;
    if (!selected.length || (selectedIds && selected.length !== selectedIds.size)) {
      throw new BadRequestException("Pilihan produk tidak cocok dengan keranjang toko ini.");
    }
    const productIds = selected.map((item) => item.product_id).filter(Boolean);
    const products = productIds.length ? await this.productRepo.find({ where: { id: In(productIds) } }) : [];
    const productById = new Map(products.map((product) => [product.id, product]));
    const assembledResult = selected.some((item) => item.assembled_id)
      ? await this.assembledProductsService.findPublic()
      : { data: [] };
    const assembledById = new Map<string, any>(
      (assembledResult?.data ?? []).map((item: any): [string, any] => [String(item.id), item]),
    );
    const lines = selected.map((item) => ({
      category_id: item.assembled_id
        ? assembledById.get(item.assembled_id)?.product_category_id ?? null
        : productById.get(item.product_id ?? "")?.product_category_id ?? null,
      subtotal: Number(item.subtotal) || 0,
    }));
    const quote = await this.marketplaceFeesService.calculateFee(lines);
    return quote;
  }

  async estimateMarketplaceFees(userId: string, dto: { stores?: Array<{ cart_id: string; item_ids: string[] }> }) {
    if (!Array.isArray(dto.stores) || !dto.stores.length) {
      throw new BadRequestException("Pilih minimal satu toko untuk menghitung biaya admin.");
    }
    const settings = await this.marketplaceFeesService.getSettings();
    const estimates: Array<{ cart_id: string; fee_amount: number; subtotal: number; fee_payer: "SELLER"; enabled: boolean }> = [];
    for (const [index, selection] of dto.stores.entries()) {
      const cart = await this.getActiveCart(userId, selection.cart_id);
      if (!cart?.items?.length) throw new BadRequestException("Keranjang toko tidak tersedia.");
      const ids = new Set(selection.item_ids ?? []);
      const selected = cart.items.filter((item) => ids.has(item.id));
      if (!selected.length || selected.length !== ids.size) {
        throw new BadRequestException("Pilihan produk tidak cocok dengan keranjang toko.");
      }
      const lines = await this.getMarketplaceFeeLines(selected);
      const quote = await this.marketplaceFeesService.calculateFee(lines, settings.charge_per_seller_order || index === 0);
      estimates.push({ cart_id: cart.id, ...quote });
    }
    return { estimates };
  }

  private async getMarketplaceFeeLines(items: CartItem[]) {
    const productIds = items.map((item) => item.product_id).filter(Boolean);
    const products = productIds.length ? await this.productRepo.find({ where: { id: In(productIds) } }) : [];
    const productById = new Map(products.map((product) => [product.id, product]));
    const assembledResult = items.some((item) => item.assembled_id)
      ? await this.assembledProductsService.findPublic()
      : { data: [] };
    const assembledById = new Map<string, any>(
      (assembledResult?.data ?? []).map((item: any): [string, any] => [String(item.id), item]),
    );
    return items.map((item) => ({
      category_id: item.assembled_id
        ? assembledById.get(item.assembled_id)?.product_category_id ?? null
        : productById.get(item.product_id ?? "")?.product_category_id ?? null,
      subtotal: Number(item.subtotal) || 0,
    }));
  }

  async checkoutSingle(userId: string, dto: any) {
    await this.assertIdentityReady(userId);
    const settings = await this.marketplaceFeesService.getSettings();
    if (settings.is_enabled && !settings.charge_per_seller_order && (settings.calculation_method === "FIXED" || settings.calculation_method === "COMBINED")) {
      throw new BadRequestException("Kebijakan nominal tetap per checkout harus diproses melalui checkout multi-toko.");
    }
    return this.checkout(userId, dto, true);
  }

  async checkoutBatch(userId: string, body: { orders?: any[] }) {
    if (!Array.isArray(body.orders) || !body.orders.length) {
      throw new BadRequestException("Tidak ada pesanan untuk diproses.");
    }
    if (body.orders.some((dto) => typeof dto?.name !== "string" || dto.name.trim().length < 2
      || typeof dto?.phone !== "string" || dto.phone.trim().length < 6
      || typeof dto?.address !== "string" || dto.address.trim().length < 8
      || typeof dto?.cart_id !== "string" || !Array.isArray(dto?.item_ids) || !dto.item_ids.length)) {
      throw new BadRequestException("Data penerima atau pilihan produk checkout tidak valid.");
    }
    // Validate once before creating any order so a multi-store checkout cannot
    // partially succeed for an account whose identity is still incomplete.
    await this.assertIdentityReady(userId);
    const settings = await this.marketplaceFeesService.getSettings();
    const orders: any[] = [];
    const failures: Array<{ cart_id: string; message: string }> = [];
    let fixedFeeAllocated = false;
    for (const dto of body.orders) {
      try {
        const includeFixedFee = settings.charge_per_seller_order || !fixedFeeAllocated;
        const order = await this.checkout(userId, dto, includeFixedFee);
        orders.push({ ...order, cart_id: dto.cart_id });
        if (!settings.charge_per_seller_order && includeFixedFee) fixedFeeAllocated = true;
      } catch (error) {
        failures.push({ cart_id: dto.cart_id, message: error instanceof Error ? error.message : "Pesanan toko gagal dibuat." });
      }
    }
    return { orders, failures };
  }

  private async assertIdentityReady(userId: string) {
    const result = await this.pool.query(
      `
      SELECT
        COALESCE(NULLIF(BTRIM(p.full_name), ''), u.nama) AS full_name,
        COALESCE(NULLIF(BTRIM(p.phone), ''), u.no_hp) AS phone,
        p.nik,
        p.tanggal_lahir,
        COALESCE(NULLIF(BTRIM(p.address), ''), primary_address.address_line) AS address
      FROM core.users u
      LEFT JOIN core.user_profiles p ON p.user_id = u.id
      LEFT JOIN LATERAL (
        SELECT address_line
        FROM core.user_addresses
        WHERE user_id = u.id AND is_active = TRUE
        ORDER BY is_primary DESC, created_at DESC
        LIMIT 1
      ) primary_address ON TRUE
      WHERE u.id = $1::uuid
      LIMIT 1
      `,
      [userId],
    );
    const identity = result.rows[0];
    if (
      !identity?.full_name?.trim() ||
      String(identity.phone || "").replace(/\D/g, "").length < 6 ||
      !/^\d{16}$/.test(String(identity.nik || "").trim()) ||
      !identity.tanggal_lahir ||
      !identity.address?.trim()
    ) {
      throw new BadRequestException("Lengkapi Biodata Diri sebelum melakukan transaksi.");
    }
  }

  // =========================================================
  // GET ACTIVE CART
  // =========================================================
  async getActiveCart(userId: string, cartId?: string) {
    const cart = await this.cartRepo.findOne({
      where: {
        user: { id: userId },
        status: "active",
        ...(cartId ? { id: cartId } : {}),
      },
      relations: ["items"],
      order: { created_at: "ASC" },
    });
    return cart ? this.hydrateCart(cart) : cart;
  }

  async getActiveCarts(userId: string) {
    const carts = await this.cartRepo.find({
      where: { user: { id: userId }, status: "active" },
      relations: ["items"],
      order: { created_at: "ASC" },
    });
    return Promise.all(carts.filter((cart) => cart.items?.length).map((cart) => this.hydrateCart(cart)));
  }

  private async hydrateCart(cart: Cart) {
    if (!cart?.items?.length) return { ...cart, store: await this.getStoreSummary(cart), items: [] };
    const productIds = cart.items.map((item) => item.product_id).filter(Boolean);
    const variantIds = cart.items.map((item) => item.product_variant_id).filter(Boolean);
    const [products, variants, assembledResult] = await Promise.all([
      productIds.length ? this.productRepo.find({ where: { id: In(productIds) } }) : Promise.resolve([]),
      variantIds.length ? this.variantRepo.find({ where: { id: In(variantIds) } }) : Promise.resolve([]),
      cart.items.some((item) => item.assembled_id) ? this.assembledProductsService.findPublic() : Promise.resolve({ data: [] }),
    ]);
    const productById = new Map(products.map((product) => [product.id, product]));
    const variantById = new Map(variants.map((variant) => [variant.id, variant]));
    const assembledById = new Map<string, any>(
      (assembledResult?.data ?? []).map((item: any): [string, any] => [item.id, item]),
    );
    const store = await this.getStoreSummary(cart);
    return {
      ...cart,
      store,
      items: cart.items.map((item) => ({
        ...item,
        cart_id: cart.id,
        tenant_id: cart.tenant_id,
        unit_uuid: cart.unit_uuid,
        store_name: store.name,
        store_href: store.href,
        qty: Number(item.assembled_id ? item.assembled_spec?.qty ?? item.qty : item.qty),
        product_name: item.product_id ? productById.get(item.product_id)?.name ?? "Produk" : assembledById.get(item.assembled_id ?? "")?.name ?? "Produk rakitan",
        variant_name: item.product_variant_id ? variantById.get(item.product_variant_id)?.name ?? null : null,
        product_weight_kg: item.product_id ? Number(productById.get(item.product_id)?.weight ?? 0) : null,
      })),
    };
  }

  private async getStoreSummary(cart: Pick<Cart, "tenant_id" | "unit_uuid">) {
    const isUnit = Boolean(cart.unit_uuid);
    const ownerId = cart.unit_uuid ?? cart.tenant_id;
    if (!ownerId) return { id: "", type: "tenant", name: "Toko", href: "/products" };
    const rows = isUnit
      ? await this.productRepo.manager.query(
          `SELECT cu.unit_name AS name,
                  cu.shipping_postal_code,
                  p.name AS provinsi_name,
                  k.name AS kabupaten_name
           FROM companies.company_units cu
           LEFT JOIN wilayah.provinsi p ON p.id = cu.provinsi_id
           LEFT JOIN wilayah.kabupaten k ON k.id = cu.kabupaten_id
           WHERE cu.unit_uuid = $1::uuid LIMIT 1`,
          [ownerId],
        )
      : await this.productRepo.manager.query(
          `SELECT t.nama AS name,
                  t.shipping_postal_code,
                  p.name AS provinsi_name,
                  k.name AS kabupaten_name
           FROM core.tenants t
           LEFT JOIN wilayah.provinsi p ON p.id = t.provinsi_id
           LEFT JOIN wilayah.kabupaten k ON k.id = t.kabupaten_id
           WHERE t.id = $1::uuid LIMIT 1`,
          [ownerId],
        );
    const type = isUnit ? "unit" : "tenant";
    return {
      id: ownerId,
      type,
      name: String(rows?.[0]?.name || "Toko"),
      provinsi_name: rows?.[0]?.provinsi_name ?? null,
      kabupaten_name: rows?.[0]?.kabupaten_name ?? null,
      shipping_postal_code: rows?.[0]?.shipping_postal_code ?? null,
      href: `/tenan-unit/${type}/${encodeURIComponent(ownerId)}`,
    };
  }

  // =========================================================
  // ADD ITEM TO CART
  // =========================================================
  async getShippingRates(userId: string, destination: { postal_code?: string; cart_id?: string; item_ids?: string[] }) {
    const apiKey = process.env.BITESHIP_API_KEY;
    if (!apiKey) return { configured: false, rates: [], message: "Tarif live belum aktif." };
    const postalCode = String(destination?.postal_code ?? "").trim();
    if (!/^\d{5}$/.test(postalCode)) throw new BadRequestException("Kode pos alamat tujuan harus 5 digit.");

    const cart = await this.getActiveCart(userId, destination.cart_id);
    if (!cart?.items?.length) throw new BadRequestException("Keranjang kosong.");
    const requestedIds = Array.isArray(destination.item_ids) ? new Set(destination.item_ids) : null;
    const cartItems = requestedIds ? cart.items.filter((item) => requestedIds.has(item.id)) : cart.items;
    if (!cartItems.length || (requestedIds && cartItems.length !== requestedIds.size)) {
      throw new BadRequestException("Pilihan produk tidak cocok dengan keranjang toko ini.");
    }
    const originRows = cart.unit_uuid
      ? await this.productRepo.manager.query(
          `SELECT unit_name AS name, telepon AS phone, unit_address AS address,
                  shipping_postal_code AS postal_code, shipping_latitude AS latitude,
                  shipping_longitude AS longitude
           FROM companies.company_units WHERE unit_uuid = $1::uuid LIMIT 1`, [cart.unit_uuid])
      : await this.productRepo.manager.query(
          `SELECT nama AS name, telepon AS phone, alamat AS address,
                  shipping_postal_code AS postal_code, shipping_latitude AS latitude,
                  shipping_longitude AS longitude
           FROM core.tenants WHERE id = $1::uuid LIMIT 1`, [cart.tenant_id]);
    const origin = originRows?.[0];
    if (!origin?.postal_code) return { configured: true, rates: [], message: "Toko perlu melengkapi kode pos pickup." };

    const assembled = cartItems.some((item) => item.assembled_id || item.product_type === "assembled");
    if (assembled) return { configured: true, rates: [], manual_quote_required: true, message: "Produk rakitan perlu konfirmasi ukuran paket dan ongkir dari penjual." };
    const productIds = cartItems.map((item) => item.product_id).filter(Boolean);
    const products = productIds.length ? await this.productRepo.find({ where: { id: In(productIds) } }) : [];
    const productById = new Map(products.map((product) => [product.id, product]));
    const packages = cartItems.map((item) => {
      const product: any = productById.get(item.product_id ?? "");
      const dimension = product?.dimension ?? {};
      const quantity = Number(item.qty);
      const weightKg = Number(product?.weight ?? 0);
      return {
        name: product?.name ?? "Produk",
        value: Math.max(1, Math.round(Number(item.subtotal))),
        // Database stores kilograms. Send the billable, rounded-up line total
        // to Biteship in grams and keep quantity at one to avoid double-counting.
        weight: weightKg > 0 ? Math.ceil(weightKg * quantity) * 1000 : 0,
        length: Number(dimension.length ?? dimension.panjang ?? 0),
        width: Number(dimension.width ?? dimension.lebar ?? 0),
        height: Number(dimension.height ?? dimension.tinggi ?? 0),
        quantity: 1,
      };
    });
    const cacheKey = `${userId}:${cart.id}:${postalCode}:${cartItems.map((item) => `${item.id}-${item.qty}-${item.subtotal}`).join(",")}`;
    const cachedRates = this.shippingRateCache.get(cacheKey);
    if (cachedRates && cachedRates.expiresAt > Date.now()) {
      return { configured: true, rates: cachedRates.rates, services: cachedRates.services, message: cachedRates.rates.length ? null : "Tidak ada layanan kurir yang tersedia untuk rute ini.", cached: true };
    }
    const authorization = apiKey.trim().replace(/^Bearer\s+/i, "");
    let couriers: any[];
    if (this.courierCatalogCache && this.courierCatalogCache.expiresAt > Date.now()) {
      couriers = this.courierCatalogCache.couriers;
    } else {
      const courierResponse = await fetch("https://api.biteship.com/v1/couriers", {
        headers: { Authorization: authorization, "Content-Type": "application/json" },
      });
      const courierResult: any = await courierResponse.json().catch(() => null);
      if (!courierResponse.ok) throw new BadRequestException(courierResult?.message || "Daftar kurir gagal dimuat dari provider.");
      couriers = Array.isArray(courierResult?.couriers) ? courierResult.couriers : [];
      this.courierCatalogCache = { expiresAt: Date.now() + 60 * 60 * 1000, couriers };
    }
    const courierCodes = [...new Set(couriers.map((courier: any) => String(courier.courier_code ?? "").trim()).filter(Boolean))];
    if (!courierCodes.length) {
      return { configured: true, rates: [], services: [], message: "Belum ada layanan kurir yang aktif di akun Biteship." };
    }
    if (packages.some((item) => item.weight <= 0)) {
      return {
        configured: true,
        rates: [],
        services: [],
        message: "Berat produk belum diisi oleh penjual.",
      };
    }

    const response = await fetch("https://api.biteship.com/v1/rates/couriers", {
      method: "POST",
      headers: { Authorization: authorization, "Content-Type": "application/json" },
      body: JSON.stringify({ origin_postal_code: Number(origin.postal_code), destination_postal_code: Number(postalCode), couriers: courierCodes.join(","), items: packages }),
    });
    const result: any = await response.json().catch(() => null);
    if (!response.ok) throw new BadRequestException(result?.message || "Tarif kurir gagal dimuat dari provider.");
    const pricing = Array.isArray(result?.pricing) ? result.pricing : Array.isArray(result?.data) ? result.data : [];
    const services = pricing.map((rate: any) => ({ ...rate, available: true }));
    this.shippingRateCache.set(cacheKey, { expiresAt: Date.now() + 2 * 60 * 1000, rates: pricing, services });
    return { configured: true, rates: pricing, services, message: pricing.length ? null : "Tidak ada layanan kurir yang tersedia untuk rute ini." };
  }

  // =========================================================
  // ADD ITEM TO CART
  // =========================================================
  async addToCart(userId: string, dto: AddToCartDto) {
    if (!Number.isInteger(Number(dto.qty)) || Number(dto.qty) < 1) {
      throw new BadRequestException("Jumlah produk tidak valid.");
    }

    const isAssembled = dto.product_type === "assembled" || Boolean(dto.assembled_id);
    let owner: { tenant_id: string | null; unit_uuid: string | null };
    let price: number;
    let name: string;
    let spec: Record<string, any> | null = null;

    if (isAssembled) {
      const result = await this.assembledProductsService.findPublic();
      const assembled = (result?.data ?? []).find((item: any) => item.id === dto.assembled_id);
      if (!assembled) throw new NotFoundException("Produk rakitan tidak ditemukan atau tidak dipublikasikan.");
      const dimensions = dto.assembled_spec ?? {};
      const calculatedTotal = this.calculateAssembledPrice(assembled, dimensions, Number(dto.qty));
      if (calculatedTotal <= 0) throw new BadRequestException("Ukuran produk belum lengkap atau harga belum tersedia.");
      owner = { tenant_id: assembled.tenant_id ?? null, unit_uuid: assembled.unit_uuid ?? null };
      price = calculatedTotal / Number(dto.qty);
      name = assembled.name;
      spec = {
        width: Number(dimensions.width ?? 0), height: Number(dimensions.height ?? 0), depth: Number(dimensions.depth ?? 0),
        qty: Number(dto.qty),
        calculation_type: assembled.calculation_type, unit: assembled.unit,
        materials: assembled.materials ?? [],
        overhead: Number(assembled.costing?.overhead_cost ?? 0),
        labor: Number(assembled.costing?.labor_cost ?? 0),
        profit: Number(assembled.costing?.profit_cost ?? 0),
        subtotal_material: Number(assembled.costing?.total_cost ?? 0),
        total_price: calculatedTotal,
      };
    } else {
      if (!dto.product_id) throw new BadRequestException("Produk tidak valid.");
      const product = await this.productRepo.findOne({ where: { id: dto.product_id, is_active: true, is_published: true } });
      if (!product) throw new NotFoundException("Produk tidak ditemukan atau tidak dipublikasikan.");
      let variant: ProductVariantEntity | null = null;
      if (dto.product_variant_id) {
        variant = await this.variantRepo.findOne({ where: { id: dto.product_variant_id, product_id: product.id, is_active: true } });
        if (!variant) throw new BadRequestException("Varian produk tidak valid.");
      }
      price = await this.resolveProductPrice(product, variant?.id ?? null, variant?.price ?? null);
      if (!Number.isFinite(price) || price <= 0) throw new BadRequestException("Harga produk belum tersedia.");
      const availableStock = await this.resolveAvailableStock(product, variant);
      if (availableStock < Number(dto.qty)) throw new BadRequestException("Stok produk tidak mencukupi.");
      owner = { tenant_id: product.tenant_id, unit_uuid: product.unit_uuid };
      name = product.name;
    }

    if (!!owner.tenant_id === !!owner.unit_uuid) {
      throw new BadRequestException("Produk tidak memiliki satu kepemilikan toko yang valid.");
    }
    await this.assertNotOwnStore(userId, owner);

    // TypeORM may ignore null values in object-based where clauses. Use explicit
    // IS NULL predicates so tenant carts and company-unit carts stay isolated.
    let cart = await this.cartRepo.createQueryBuilder("cart")
      .leftJoinAndSelect("cart.items", "item")
      .where("cart.user_id = :userId", { userId })
      .andWhere("cart.status = :status", { status: "active" })
      .andWhere(owner.tenant_id ? "cart.tenant_id = :tenantId" : "cart.tenant_id IS NULL", {
        ...(owner.tenant_id ? { tenantId: owner.tenant_id } : {}),
      })
      .andWhere(owner.unit_uuid ? "cart.unit_uuid = :unitUuid" : "cart.unit_uuid IS NULL", {
        ...(owner.unit_uuid ? { unitUuid: owner.unit_uuid } : {}),
      })
      .orderBy("cart.created_at", "ASC")
      .getOne();

    // Buat cart baru kalau belum ada
    if (!cart) {
      cart = this.cartRepo.create();
      cart.user = { id: userId } as any;
      cart.tenant_id = owner.tenant_id;
      cart.unit_uuid = owner.unit_uuid;
      cart.status = "active";
      await this.cartRepo.save(cart);
    }

    // Repeated clicks on the same product/variant (or same assembled
    // dimensions) increase its quantity instead of creating another row.
    const cartItems: CartItem[] = (cart as any).items ?? [];
    const requestedSpec = dto.assembled_spec ?? {};
    const matchingItems = cartItems.filter((item) => {
      if (isAssembled) {
        const itemSpec = item.assembled_spec ?? {};
        return (item.product_type === "assembled" || Boolean(item.assembled_id))
          && item.assembled_id === dto.assembled_id
          && Number(itemSpec.width ?? 0) === Number(requestedSpec.width ?? 0)
          && Number(itemSpec.height ?? 0) === Number(requestedSpec.height ?? 0)
          && Number(itemSpec.depth ?? 0) === Number(requestedSpec.depth ?? 0);
      }
      return item.product_type !== "assembled" && !item.assembled_id
        && item.product_id === dto.product_id
        && (item.product_variant_id ?? null) === (dto.product_variant_id ?? null);
    });

    if (matchingItems.length) {
      const [primaryItem, ...duplicateItems] = matchingItems;
      const updatedItem = await this.updateItem(userId, primaryItem.id, {
        qty: matchingItems.reduce((sum, item) => sum + Number(item.qty), Number(dto.qty)),
      });
      if (duplicateItems.length) {
        await this.itemRepo.delete({ id: In(duplicateItems.map((item) => item.id)) });
      }
      return updatedItem;
    }

    const subtotal = Number(dto.qty) * price;

    const item = this.itemRepo.create({
      cart: { id: cart.id } as any,
      product_type: isAssembled ? "assembled" : "product",
      product_id: isAssembled ? null : dto.product_id,
      product_variant_id: isAssembled ? null : dto.product_variant_id ?? null,
      assembled_id: isAssembled ? dto.assembled_id : null,
      assembled_spec: spec,
      qty: Number(dto.qty),
      price_snapshot: price,
      subtotal,
    });

    return this.itemRepo.save(item);
  }

  // =========================================================
  // UPDATE CART ITEM
  // =========================================================
  async updateItem(userId: string, id: string, dto: UpdateCartItemDto) {
    const item = await this.itemRepo.findOne({ where: { id } });

    const ownedCart = item
      ? await this.cartRepo.createQueryBuilder("cart")
          .where("cart.id = :cartId", { cartId: item.cart_id })
          .andWhere("cart.user_id = :userId", { userId })
          .getOne()
      : null;
    if (!item || !ownedCart) throw new NotFoundException("Item not found");

    const qty = Number(dto.qty);
    if (!Number.isInteger(qty) || qty < 1) throw new BadRequestException("Jumlah produk tidak valid.");
    item.qty = qty;
    if ((item.product_type === "assembled" || item.assembled_id) && item.assembled_id) {
      const result = await this.assembledProductsService.findPublic();
      const assembled = (result?.data ?? []).find((product: any) => product.id === item.assembled_id);
      if (!assembled) throw new NotFoundException("Produk rakitan tidak tersedia.");
      const total = this.calculateAssembledPrice(assembled, item.assembled_spec ?? {}, qty);
      if (total <= 0) throw new BadRequestException("Ukuran produk belum lengkap.");
      item.price_snapshot = total / qty;
      item.subtotal = total;
      item.assembled_spec = { ...(item.assembled_spec ?? {}), qty, total_price: total };
    } else {
      const product = item.product_id
        ? await this.productRepo.findOne({ where: { id: item.product_id, is_active: true, is_published: true } })
        : null;
      if (!product) throw new NotFoundException("Produk tidak tersedia.");
      let variant: ProductVariantEntity | null = null;
      if (item.product_variant_id) {
        variant = await this.variantRepo.findOne({ where: { id: item.product_variant_id, product_id: product.id, is_active: true } });
        if (!variant) throw new BadRequestException("Varian produk tidak tersedia.");
      }
      const availableStock = await this.resolveAvailableStock(product, variant);
      if (availableStock < qty) throw new BadRequestException("Stok produk tidak mencukupi.");
      item.price_snapshot = await this.resolveProductPrice(product, variant?.id ?? null, variant?.price ?? null);
      item.subtotal = item.qty * Number(item.price_snapshot);
    }

    return this.itemRepo.save(item);
  }

  // =========================================================
  // GET PENDING ITEM COUNT
  // =========================================================
  async getPendingCount(userId: string) {
    const carts = await this.cartRepo.find({
      where: {
        user: { id: userId },
        status: "active",
      },
      relations: ["items"],
    });

    const totalItems = carts.reduce((sum, cart) =>
      sum + (cart.items ?? []).reduce((cartSum, item) => cartSum + Number(item.qty || 0), 0), 0);

    return { count: totalItems };
  }

  async getCustomerOrders(userId: string) {
    return this.ordersService.findCustomerOrders(userId);
  }

  async confirmMarketplaceDelivery(userId: string, orderId: string) {
    return this.ordersService.confirmMarketplaceDelivery(orderId, userId);
  }

  async acceptMarketplaceShippingQuote(userId: string, orderId: string) {
    return this.ordersService.acceptMarketplaceShippingQuote(orderId, userId);
  }

  async cancelMarketplaceOrder(userId: string, orderId: string) {
    return this.ordersService.cancelMarketplaceOrder(orderId, userId);
  }


  // =========================================================
  // REMOVE ITEM
  // =========================================================
  async removeItem(userId: string, id: string) {
    const item = await this.itemRepo.findOne({ where: { id } });
    const ownedCart = item
      ? await this.cartRepo.createQueryBuilder("cart")
          .where("cart.id = :cartId", { cartId: item.cart_id })
          .andWhere("cart.user_id = :userId", { userId })
          .getOne()
      : null;
    if (!item || !ownedCart) throw new NotFoundException("Item not found");

    return this.itemRepo.remove(item);
  }

  async checkout(userId: string, dto: { cart_id?: string; item_ids?: string[]; name: string; phone: string; email?: string; address: string; notes?: string; destination_postal_code?: string; shipping?: { courier_code: string; courier_name?: string; service_code: string; service_name?: string } }, includeFixedFee = true) {
    const cart = await this.getActiveCart(userId, dto.cart_id);
    if (!cart?.items?.length) throw new BadRequestException("Keranjang kosong.");
    const selectedIds = Array.isArray(dto.item_ids) ? new Set(dto.item_ids) : null;
    const selectedCartItems = selectedIds ? cart.items.filter((item) => selectedIds.has(item.id)) : cart.items;
    if (!selectedCartItems.length || (selectedIds && selectedCartItems.length !== selectedIds.size)) {
      throw new BadRequestException("Pilihan produk tidak cocok dengan keranjang toko ini.");
    }
    if (!!cart.tenant_id === !!cart.unit_uuid) throw new BadRequestException("Toko pada keranjang tidak valid.");
    await this.assertNotOwnStore(userId, cart);

    const ids = selectedCartItems.map((item) => item.product_id).filter(Boolean);
    const products = ids.length ? await this.productRepo.find({ where: { id: In(ids) } }) : [];
    const productById = new Map(products.map((product) => [product.id, product]));
    const assembledResult = await this.assembledProductsService.findPublic();
    const assembledById = new Map((assembledResult?.data ?? []).map((item: any) => [item.id, item]));
    const items = await Promise.all(selectedCartItems.map(async (item) => {
      if ((item.product_type === "assembled" || item.assembled_id) && item.assembled_id) {
        const assembled: any = assembledById.get(item.assembled_id);
        if (!assembled) throw new BadRequestException("Ada produk rakitan yang sudah tidak tersedia.");
        if (assembled.tenant_id !== cart.tenant_id || assembled.unit_uuid !== cart.unit_uuid) {
          throw new BadRequestException("Kepemilikan produk rakitan berubah. Perbarui keranjang sebelum checkout.");
        }
        const calculatedTotal = this.calculateAssembledPrice(assembled, item.assembled_spec ?? {}, item.qty);
        if (Math.abs(calculatedTotal - Number(item.subtotal)) > 0.01) {
          throw new BadRequestException("Harga atau spesifikasi rakitan berubah. Perbarui keranjang sebelum checkout.");
        }
        return {
          product_type: "assembled", assembled_id: item.assembled_id, name: assembled.name,
          quantity: item.qty, base_price: Number(item.price_snapshot), total_price: calculatedTotal,
          category_id: assembled.product_category_id ?? null,
          meta_json: {
            width: item.assembled_spec?.width ?? null,
            height: item.assembled_spec?.height ?? null,
            depth: item.assembled_spec?.depth ?? null,
            qty: item.qty,
            area: item.assembled_spec?.width && item.assembled_spec?.height
              ? Number(item.assembled_spec.width) * Number(item.assembled_spec.height)
              : null,
            volume: item.assembled_spec?.width && item.assembled_spec?.height && item.assembled_spec?.depth
              ? Number(item.assembled_spec.width) * Number(item.assembled_spec.height) * Number(item.assembled_spec.depth)
              : null,
            unit: item.assembled_spec?.unit ?? null,
            calculation_type: item.assembled_spec?.calculation_type ?? null,
          },
          assembled_spec: item.assembled_spec,
        };
      }
      const product = item.product_id ? productById.get(item.product_id) : null;
      if (!product || !product.is_active || !product.is_published) {
        throw new BadRequestException("Ada produk keranjang yang sudah tidak tersedia.");
      }
      if (product.tenant_id !== cart.tenant_id || product.unit_uuid !== cart.unit_uuid) {
        throw new BadRequestException("Kepemilikan produk berubah. Perbarui keranjang sebelum checkout.");
      }
      let variant: ProductVariantEntity | null = null;
      if (item.product_variant_id) {
        variant = await this.variantRepo.findOne({ where: { id: item.product_variant_id, product_id: product.id, is_active: true } });
        if (!variant) throw new BadRequestException("Ada varian produk yang sudah tidak tersedia.");
      }
      const availableStock = await this.resolveAvailableStock(product, variant);
      if (availableStock < Number(item.qty)) throw new BadRequestException("Stok produk tidak mencukupi.");
      const currentPrice = await this.resolveProductPrice(product, variant?.id ?? null, variant?.price ?? null);
      if (Math.abs(Number(currentPrice) - Number(item.price_snapshot)) > 0.01) {
        throw new BadRequestException("Harga produk berubah. Perbarui keranjang sebelum checkout.");
      }
      return {
        product_type: "product",
        product_id: product.id,
        variant_id: item.product_variant_id ?? null,
        name: product.name,
        quantity: item.qty,
        base_price: Number(item.price_snapshot),
        total_price: Number(item.subtotal),
        category_id: product.product_category_id ?? null,
      };
    }));
    const assembledNeedsQuote = selectedCartItems.some((item) => item.product_type === "assembled" || Boolean(item.assembled_id));
    let shippingCost = 0;
    let shippingMethod: string | null = null;
    let shippingCourier: string | null = null;
    let shippingService: string | null = null;
    if (!dto.shipping && dto.destination_postal_code && process.env.BITESHIP_API_KEY) {
      const available: any = await this.getShippingRates(userId, { postal_code: dto.destination_postal_code, cart_id: cart.id, item_ids: selectedCartItems.map((item) => item.id) });
      if (available?.rates?.length) throw new BadRequestException("Pilih salah satu layanan pengiriman yang tersedia sebelum membuat pesanan.");
    }
    if (dto.shipping) {
      if (!dto.destination_postal_code) throw new BadRequestException("Kode pos tujuan diperlukan untuk memvalidasi tarif.");
      const quote: any = await this.getShippingRates(userId, { postal_code: dto.destination_postal_code, cart_id: cart.id, item_ids: selectedCartItems.map((item) => item.id) });
      const selected = (quote?.rates ?? []).find((rate: any) =>
        String(rate.courier_code ?? "").toLowerCase() === dto.shipping!.courier_code.toLowerCase() &&
        String(rate.courier_service_code ?? "").toLowerCase() === dto.shipping!.service_code.toLowerCase(),
      );
      if (!selected || !Number.isFinite(Number(selected.price)) || Number(selected.price) < 0) {
        throw new BadRequestException("Tarif yang dipilih sudah kedaluwarsa. Muat ulang tarif lalu pilih kembali.");
      }
      shippingCost = Number(selected.price);
      shippingMethod = "COURIER";
      shippingCourier = String(selected.courier_name ?? selected.courier_code);
      shippingService = String(selected.courier_service_name ?? selected.courier_service_code);
    }
    const productSubtotal = items.reduce((sum, item) => sum + item.total_price, 0);
    const feeQuote = await this.marketplaceFeesService.calculateFee(items.map((item: any) => ({
      category_id: item.category_id,
      subtotal: item.total_price,
    })), includeFixedFee);
    const total = productSubtotal + shippingCost;
    const order = await this.ordersService.createOrder({
      tenant_id: cart.tenant_id,
      unit_uuid: cart.unit_uuid,
      customer_name: dto.name,
      customer_phone: dto.phone,
      customer_email: dto.email ?? null,
      customer_address: dto.address,
      notes: dto.notes ?? null,
      status: assembledNeedsQuote ? "WAITING_SELLER_SHIPPING_QUOTE" : "WAITING_PAYMENT",
      payment_status: "UNPAID",
      total_amount: total,
      shipping_method: shippingMethod,
      shipping_courier: shippingCourier,
      shipping_service: shippingService,
      shipping_cost: shippingCost,
      shipping_status: assembledNeedsQuote ? "QUOTE_PENDING" : shippingMethod ? "PENDING" : "UNSELECTED",
      items,
    } as any, userId, feeQuote.fee_amount, assembledNeedsQuote ? { destination_postal_code: dto.destination_postal_code } : undefined);
    await this.itemRepo.delete({ id: In(selectedCartItems.map((item) => item.id)) });
    const remainingCount = await this.itemRepo.count({ where: { cart_id: cart.id } });
    if (remainingCount === 0) cart.status = "checked_out";
    await this.cartRepo.save(cart);
    return order;
  }

  private calculateAssembledPrice(product: any, values: Record<string, any>, qty: number): number {
    const base = Number(product.price ?? 0);
    const type = String(product.calculation_type ?? "unit").toLowerCase();
    const width = Number(values.width ?? 0);
    const height = Number(values.height ?? 0);
    const depth = Number(values.depth ?? 0);
    if (["m", "cm", "mm", "m1", "cm1", "mm1"].includes(type)) return width * (["m", "m1"].includes(type) ? 1 : ["cm", "cm1"].includes(type) ? 0.01 : 0.001) * base * qty;
    if (type === "m2" || type === "cm2" || type === "mm2") {
      if (width <= 0 || height <= 0) return 0;
      const factor = type === "m2" ? 1 : type === "cm2" ? 0.01 : 0.001;
      return width * factor * height * factor * base * qty;
    }
    if (type === "m3" || type === "cm3" || type === "mm3") {
      if (width <= 0 || height <= 0 || depth <= 0) return 0;
      const factor = type === "m3" ? 1 : type === "cm3" ? 0.01 : 0.001;
      return width * factor * height * factor * depth * factor * base * qty;
    }
    return qty * base;
  }

  private async assertNotOwnStore(userId: string, owner: { tenant_id?: string | null; unit_uuid?: string | null }) {
    const rows = await this.productRepo.manager.query(
      `
      SELECT EXISTS (
        SELECT 1
        FROM core.users u
        WHERE u.id = $1::uuid
          AND (
            ($2::uuid IS NOT NULL AND u.tenant_id = $2::uuid)
            OR ($3::uuid IS NOT NULL AND (
              EXISTS (
                SELECT 1 FROM companies.company_manpower mp
                WHERE mp.user_id = u.id
                  AND mp.unit_usaha_id = $3::uuid
                  AND mp.company_id = u.company_id
                  AND mp.penempatan_type = 'unit'
              )
              OR EXISTS (
                SELECT 1 FROM companies.company_units cu
                WHERE cu.unit_uuid = $3::uuid
                  AND cu.company_id = u.company_id
                  AND EXISTS (
                    SELECT 1 FROM core.user_roles ur
                    JOIN core.roles r ON r.id = ur.role_id
                    WHERE ur.user_id = u.id
                      AND LOWER(r.name) = 'owner'
                  )
              )
            ))
          )
      ) AS is_owner
      `,
      [userId, owner.tenant_id ?? null, owner.unit_uuid ?? null],
    );
    if (rows?.[0]?.is_owner === true || rows?.[0]?.is_owner === "true") {
      throw new ForbiddenException("Anda tidak dapat membeli produk dari toko milik akun sendiri.");
    }
  }

  private async resolveProductPrice(product: ProductEntity, variantId: string | null, fallback: number | null): Promise<number> {
    const rows = await this.productRepo.manager.query(
      `SELECT price FROM inventory.product_unit_prices
       WHERE product_id = $1 AND variant_id IS NOT DISTINCT FROM $2::uuid
       ORDER BY is_default DESC LIMIT 1`,
      [product.id, variantId],
    );
    const price = Number(rows?.[0]?.price ?? fallback ?? product.final_price ?? product.price ?? 0);
    if (!Number.isFinite(price) || price <= 0) return 0;
    const promo = variantId
      ? await this.productRepo.manager.query(
          `SELECT COALESCE(unit_price.price, variant.price) AS price,
                  variant.discount_price, variant.discount_start_at, variant.discount_end_at
           FROM inventory.product_variants variant
           LEFT JOIN inventory.product_unit_prices unit_price
             ON unit_price.product_id = variant.product_id
            AND unit_price.variant_id = variant.id
            AND unit_price.is_default = true
           WHERE variant.id = $1 LIMIT 1`,
          [variantId],
        ).then((result: any[]) => result?.[0])
      : product;
    if (variantId || product.discount_type === "amount") {
      const configuredSalePrice = Number(promo?.discount_price ?? 0);
      // Variant promo price is stored for its base unit. For another unit,
      // preserve the same discount ratio as the base unit price.
      const basePrice = variantId ? Number(promo?.price ?? 0) : price;
      const salePrice = variantId && basePrice > 0
        ? price * (configuredSalePrice / basePrice)
        : configuredSalePrice;
      const startsAt = new Date(String(promo?.discount_start_at ?? "")).getTime();
      const endsAt = new Date(String(promo?.discount_end_at ?? "")).getTime();
      const now = Date.now();
      if (salePrice > 0 && salePrice < price && Number.isFinite(startsAt) && Number.isFinite(endsAt) && now >= startsAt && now < endsAt) {
        return salePrice;
      }
    }
    return price;
  }

  private async resolveAvailableStock(product: ProductEntity, variant: ProductVariantEntity | null): Promise<number> {
    const stockColumn = variant ? "variant_id" : "product_id";
    const rows = await this.productRepo.manager.query(
      `SELECT COUNT(*)::int AS row_count, COALESCE(SUM(qty_on_hand), 0) AS qty
       FROM inventory.inventory_stocks
       WHERE ${stockColumn} = $1
         ${variant ? "" : "AND variant_id IS NULL"}
         AND tenant_id IS NOT DISTINCT FROM $2::uuid
         AND unit_uuid IS NOT DISTINCT FROM $3::uuid`,
      [variant?.id ?? product.id, product.tenant_id, product.unit_uuid],
    );
    if (Number(rows?.[0]?.row_count ?? 0) > 0) {
      return Number(rows[0].qty ?? 0);
    }
    return Number(variant?.stock ?? product.stock ?? 0);
  }
}
