//============================================================================
//apps\mobile\src\features\tenant-unit\penjualan\services\penjualan.service.ts
//============================================================================
import { API_ORIGIN, apiRequest } from '@/lib/api';
import type { PosCashAccount, PosOrder, PosProduct, PosScope, PosSettings, ProductUnit } from '../types/penjualan.types';

const DEFAULT_SETTINGS: PosSettings = { taxRate: 0, serviceRate: 0, defaultDiscount: 0 };

function rowsOf(payload: any): any[] {
  let value = payload;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(value)) return value;
    value = value?.data ?? value?.items ?? value?.products ?? value?.orders ?? value?.customers ?? value?.accounts ?? value?.rows;
  }
  return [];
}

function mapUnits(units: any, product: any): ProductUnit[] {
  const mapped = Array.isArray(units) ? units.map((unit: any) => ({
    unit_id: String(unit.unit_id ?? unit.id ?? ''),
    name: String(unit.name ?? unit.unit_name ?? unit.nama_satuan ?? 'Pcs'),
    price: Number(unit.price ?? unit.selling_price ?? product.price ?? 0),
    barcode: String(unit.barcode ?? ''),
    is_base: Boolean(unit.is_base),
  })).filter((unit: ProductUnit) => unit.unit_id) : [];
  if (mapped.length) return mapped;
  return [{ unit_id: String(product.base_unit?.id ?? ''), name: String(product.unit_name ?? product.unit ?? 'Pcs'), price: Number(product.price ?? product.harga ?? 0), is_base: true }];
}

function imageUrl(value?: string | null) {
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  return `${API_ORIGIN}/${value.replace(/^\/+/, '')}`;
}

function mapProducts(raw: any[]): PosProduct[] {
  return raw.flatMap((product) => {
    const variants = product.price_mode === 'VARIANT' && Array.isArray(product.variants) ? product.variants : null;
    const base = {
      product_id: String(product.product_id ?? product.id ?? product.uuid ?? ''),
      name: String(product.name ?? product.nama_produk ?? product.product_name ?? 'Produk'),
      brand_name: String(product.brand_name ?? product.brandName ?? product.brand?.name ?? product.brand_configuration?.name ?? ''),
      barcode: String(product.barcode ?? ''),
      image_url: imageUrl(product.image_url ?? product.thumbnail ?? product.gallery?.[0]),
      warehouse_id: product.warehouse_id ?? product.warehouse?.id ?? null,
      warehouse: product.warehouse_name ?? product.warehouse?.name,
    };
    const toPosProduct = (item: any, variantId: string | null): PosProduct => {
      const units = mapUnits(item.units ?? product.units, item);
      const primary = units.find((unit) => unit.is_base) ?? units[0];
      const stocks = item.stocks ?? product.stocks ?? product.inventory_stocks;
      const stock = Number(item.stock ?? (Array.isArray(stocks) ? stocks.reduce((sum: number, row: any) => sum + Number(row.qty ?? row.quantity ?? 0), 0) : 0));
      return {
        ...base,
        id: String(item.id ?? product.id ?? product.uuid ?? ''),
        variant_id: variantId,
        barcode: String(item.barcode ?? product.barcode ?? ''),
        name: String(item.name ?? item.variant_name ?? base.name),
        price: Number(primary?.price ?? item.price ?? product.price ?? product.harga ?? 0),
        stock: Math.max(stock, 0),
        units,
        warehouse_id: item.warehouse_id ?? item.warehouse?.id ?? base.warehouse_id,
        warehouse: item.warehouse_name ?? item.warehouse?.name ?? base.warehouse,
      };
    };
    const products: PosProduct[] = variants
      ? variants.map((variant: any) => toPosProduct(variant, String(variant.id)))
      : [toPosProduct(product, null)];
    return products.filter((item) => item.id && item.price >= 0);
  });
}

export async function fetchPosProducts(token: string, scope: PosScope, contextUuid: string): Promise<PosProduct[]> {
  const query = scope === 'TENANT' ? `tenant_id=${encodeURIComponent(contextUuid)}` : `unit_uuid=${encodeURIComponent(contextUuid)}`;
  const payload = await apiRequest<any>(`/products?${query}`, token);
  return mapProducts(rowsOf(payload));
}

export async function fetchPosSettings(token: string, scope: PosScope, contextUuid: string): Promise<PosSettings> {
  try {
    const result = await apiRequest<any>(`/seller/${encodeURIComponent(contextUuid)}/settings/pos-pricing?mode=${scope}`, token);
    const data = result?.data ?? result;
    return { taxRate: Number(data?.tax_rate ?? 0), serviceRate: Number(data?.service_rate ?? 0), defaultDiscount: Number(data?.default_discount ?? 0) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function fetchPendingPosOrders(token: string, scope: PosScope, contextUuid: string): Promise<PosOrder[]> {
  const query = new URLSearchParams({ source: 'dashboard' });
  query.set(scope === 'TENANT' ? 'tenant_id' : 'unit_uuid', contextUuid);
  const payload = await apiRequest<any>(`/inventory/orders?${query.toString()}`, token);
  return rowsOf(payload).filter((row) => String(row.status ?? '').toLowerCase() === 'waiting_payment').map((row) => ({
    id: String(row.id), order_number: String(row.order_number ?? row.id), customer_name: row.customer_name ?? '', customer_phone: row.customer_phone ?? '', customer_address: row.customer_address ?? '', dp_amount: Number(row.dp_amount ?? 0), items: Array.isArray(row.items) ? row.items : [],
  }));
}

export async function fetchPosCashAccounts(token: string, scope: PosScope, contextUuid: string): Promise<PosCashAccount[]> {
  const payload = await apiRequest<any>('/company/accounting/cash-accounts', token);
  const accounts = rowsOf(payload).filter((row) => row.is_active !== false);
  const mapped: PosCashAccount[] = accounts.filter((account) => scope === 'TENANT' || !Array.isArray(account.unit_uuids) || account.unit_uuids.includes(contextUuid)).map((account) => ({
    id: String(account.id), account_name: String(account.account_name ?? account.name ?? 'Akun pembayaran'), account_type: account.account_type, account_number: account.account_number ?? null, account_holder_name: account.account_holder_name ?? null, is_active: account.is_active !== false, unit_uuids: account.unit_uuids, payment_channels: Array.isArray(account.payment_channels) ? account.payment_channels.map((channel: any) => String(channel.payment_channel ?? channel).toUpperCase()) : [],
  })).filter((account) => ['KAS', 'BANK', 'E-WALLET'].includes(account.account_type));
  return mapped;
}

export async function fetchPaymentChannels(token: string, accountId: string): Promise<string[]> {
  const payload = await apiRequest<any>(`/company/accounting/cash-accounts/${encodeURIComponent(accountId)}/payment-channels`, token);
  return rowsOf(payload).map((row) => String(row.payment_channel ?? row.paymentChannel ?? row).toUpperCase()).filter(Boolean);
}

export async function submitPosCheckout(token: string, contextUuid: string, scope: PosScope, payload: Record<string, any>) {
  const body = { ...payload, tenant_id: scope === 'TENANT' ? contextUuid : null };
  return apiRequest<any>(`/seller/${encodeURIComponent(contextUuid)}/pos/checkout`, token, { method: 'POST', body: JSON.stringify(body) });
}
