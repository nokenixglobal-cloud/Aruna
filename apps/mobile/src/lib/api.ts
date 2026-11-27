//==========================
//apps\mobile\src\lib\api.ts
//==========================

import * as SecureStore from 'expo-secure-store';

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
export const API_URL = (configuredApiUrl || 'http://localhost:4000/api').replace(/\/$/, '');
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');
const TOKEN_KEY = 'aruna_user_token';
const USER_KEY = 'aruna_user_profile';

export type AuthUser = {
  id: string | number;
  email?: string;
  no_hp?: string | null;
  phone?: string | null;
  nama?: string;
  avatar_url?: string | null;
  scope?: string;
  scopes?: string[];
  roles?: Array<{ name?: string; scope?: string; scope_code?: string; source?: string; company_id?: string }>;
  tenant_id?: string | null;
  tenantId?: string | null;
  contextUuid?: string | null;
  company_id?: string | null;
  company_uuid?: string | null;
  role?: string;
  status_setup?: string;
  has_paid?: boolean;
  is_approved?: boolean;
  [key: string]: unknown;
};

export function hasUserScope(user: AuthUser | null | undefined, scope: string): boolean {
  if (!user || !scope) return false;
  const normalized = scope.trim().toLowerCase();
  return [
    user.scope,
    ...(user.scopes || []),
    ...(user.roles || []).flatMap((role) => [role.scope, role.scope_code]),
  ]
    .some((value) => typeof value === 'string' && value.trim().toLowerCase() === normalized);
}

export function hasUserRoleInScope(user: AuthUser | null | undefined, roleName: string, scopeName: string): boolean {
  if (!user || !roleName || !scopeName) return false;
  const role = roleName.trim().toLowerCase();
  const scope = scopeName.trim().toLowerCase();
  const matchedRole = user.roles?.some((item) =>
    String(item.name ?? '').trim().toLowerCase() === role
    && String(item.scope ?? item.scope_code ?? '').trim().toLowerCase() === scope,
  ) ?? false;
  return matchedRole || (
    String(user.role ?? '').trim().toLowerCase() === role
    && String(user.scope ?? '').trim().toLowerCase() === scope
  );
}

export function getMobileLoginRedirect(user: AuthUser | null | undefined): string {
  const isCompanyOwner = hasUserRoleInScope(user, 'owner', 'company');
  if (hasUserRoleInScope(user, 'staff', 'company') && !isCompanyOwner) {
    return '/dashboard/employee';
  }
  return '/products';
}

export type CompanyUnit = {
  unit_uuid: string;
  unit_name?: string;
  nama_unit?: string;
  name?: string;
  bidang_usaha?: { icon?: string | null } | Array<{ icon?: string | null }> | null;
  [key: string]: unknown;
};

export type CompanyDashboardProfile = {
  company_name?: string;
  company_logo?: string | null;
  tagline?: string | null;
  units?: CompanyUnit[];
  [key: string]: unknown;
};

export type DashboardTrendPoint = { date: string; label: string; value: number };
export type DashboardStat = { id: string; label: string; value: number | string; icon?: string; color?: string; currency?: boolean };
export type DashboardActivity = { id: string; title: string; description?: string; time?: string; type?: string };
export type DashboardSummary = {
  context: { contextUuid: string; scope: 'TENANT' | 'COMPANY' | 'UNIT'; tenantId: string | null; companyId: string | null; unitUuid: string | null; unitUuids?: string[] | null; salesUnitUuids?: string[] | null; marketplaceUnitUuids?: string[] | null; capabilities: { sales: boolean; marketplace: boolean }; [key: string]: unknown };
  stats: DashboardStat[];
  activities: DashboardActivity[];
  revenueTrend: DashboardTrendPoint[];
  receivable: { totalReceivable: number; totalDp: number; totalPaid: number; outstanding: number; transactionCount: number; partialCount: number };
  profit: { revenue: number; costOfGoodsSold: number; grossProfit: number; grossMargin: number; transactionCount: number };
  marketplace: { orderCount: number; todayOrderCount: number; paidOrderCount: number; pendingPaymentCount: number; cancelledOrderCount: number; otherOrderCount: number; paidOrderTotal: number; revenueTrend: DashboardTrendPoint[] };
};

export async function fetchDashboardSummary(token: string, contextUuid: string): Promise<DashboardSummary> {
  if (!contextUuid.trim()) throw new Error('Konteks dashboard tidak ditemukan.');
  const response = await request<any>(`/dashboard/${encodeURIComponent(contextUuid)}/summary`, token);
  const data = response?.data ?? response;
  const normalizeTrend = (items: any): DashboardTrendPoint[] => Array.isArray(items)
    ? items.map((item) => ({ date: String(item?.date ?? ''), label: String(item?.label ?? ''), value: Number(item?.value ?? 0) }))
      .filter((item) => item.date && Number.isFinite(item.value))
    : [];
  const receivable = data?.receivable ?? {};
  const profit = data?.profit ?? {};
  const marketplace = data?.marketplace ?? {};
  return {
    context: {
      contextUuid: String(data?.context?.contextUuid ?? contextUuid),
      scope: data?.context?.scope ?? 'TENANT',
      tenantId: data?.context?.tenantId ?? null,
      companyId: data?.context?.companyId ?? null,
      unitUuid: data?.context?.unitUuid ?? null,
      unitUuids: Array.isArray(data?.context?.unitUuids) ? data.context.unitUuids.map(String) : null,
      salesUnitUuids: Array.isArray(data?.context?.salesUnitUuids) ? data.context.salesUnitUuids.map(String) : null,
      marketplaceUnitUuids: Array.isArray(data?.context?.marketplaceUnitUuids) ? data.context.marketplaceUnitUuids.map(String) : null,
      capabilities: {
        sales: Boolean(data?.context?.capabilities?.sales),
        marketplace: Boolean(data?.context?.capabilities?.marketplace),
      },
    },
    stats: Array.isArray(data?.stats) ? data.stats.map((item: any) => ({ ...item, id: String(item?.id ?? ''), label: String(item?.label ?? ''), value: item?.value ?? 0 })) : [],
    activities: Array.isArray(data?.activities) ? data.activities : [],
    revenueTrend: normalizeTrend(data?.revenueTrend),
    receivable: {
      totalReceivable: Number(receivable.totalReceivable ?? 0), totalDp: Number(receivable.totalDp ?? 0),
      totalPaid: Number(receivable.totalPaid ?? 0), outstanding: Number(receivable.outstanding ?? 0),
      transactionCount: Number(receivable.transactionCount ?? 0), partialCount: Number(receivable.partialCount ?? 0),
    },
    profit: {
      revenue: Number(profit.revenue ?? 0), costOfGoodsSold: Number(profit.costOfGoodsSold ?? 0),
      grossProfit: Number(profit.grossProfit ?? 0), grossMargin: Number(profit.grossMargin ?? 0),
      transactionCount: Number(profit.transactionCount ?? 0),
    },
    marketplace: {
      orderCount: Number(marketplace.orderCount ?? 0), todayOrderCount: Number(marketplace.todayOrderCount ?? 0),
      paidOrderCount: Number(marketplace.paidOrderCount ?? 0), pendingPaymentCount: Number(marketplace.pendingPaymentCount ?? 0),
      cancelledOrderCount: Number(marketplace.cancelledOrderCount ?? 0), otherOrderCount: Number(marketplace.otherOrderCount ?? 0),
      paidOrderTotal: Number(marketplace.paidOrderTotal ?? 0), revenueTrend: normalizeTrend(marketplace.revenueTrend),
    },
  };
}

export type Product = {
  id: string | number;
  slug?: string;
  source?: 'normal' | 'assembled';
  product_source?: 'PRODUCT' | 'ASSEMBLED';
  created_at?: string;
  name?: string;
  nama_produk?: string;
  product_name?: string;
  description?: string;
  deskripsi?: string;
  price?: number | string;
  harga?: number | string;
  image_url?: string;
  image?: string;
  thumbnail_url?: string;
  [key: string]: unknown;
};

export type PublicProductDetail = { product: Product; seller?: Record<string, any> | null };
export type ProductDiscoveryType = 'POPULAR' | 'BEST_SELLING' | 'NEWEST';
export type MarketplaceCategory = { id: string | number; name: string };
export type MarketplaceProductType = { id: string | number; name: string; product_category_id?: string | number };
export type MarketplaceBrand = { id: string | number; name: string };
export type MarketplaceRegion = { provinceId: string; provinceName: string; regencyId?: string; regencyName?: string };
export type MarketplaceAnnouncement = { id: string; message: string };
export type MarketplaceEvent = { id: string | number; slug: string; name: string };
export type MarketplaceHeroSlide = {
  id: string | number;
  image_url: string;
  image_alt?: string | null;
  title?: string | null;
  subtitle?: string | null;
  button_text?: string | null;
  button_url?: string | null;
};
const marketplaceViewSessionId = `mobile-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export async function apiRequest<T>(path: string, token?: string, init: RequestInit = {}): Promise<T> {
  const isMultipart = typeof FormData !== 'undefined' && init.body instanceof FormData;
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body && !isMultipart ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const payload: any = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload?.message;
    throw new Error(Array.isArray(message) ? message.join(', ') : message || `Permintaan gagal (${response.status}).`);
  }
  return payload as T;
}

const request = apiRequest;

export async function registerUser(payload: { nama: string; email: string; no_hp: string; password: string }) {
  return request<{ message?: string; user?: AuthUser }>('/auth/register', undefined, {
    method: 'POST',
    body: JSON.stringify({ nama: payload.nama.trim(), email: payload.email.trim(), no_hp: payload.no_hp.trim() || undefined, password: payload.password }),
  });
}

export async function setUserPassword(token: string, password: string) {
  const result = await request<{ message?: string }>('/auth/user/set-password', undefined, {
    method: 'POST',
    body: JSON.stringify({ token, password }),
  });
  return { message: result.message || 'Password berhasil dibuat. Silakan masuk.' };
}

export async function fetchTenantOnboarding(token: string) {
  return request<{ application?: { status?: string; tenant_id?: string | null; store_name?: string; slug?: string; address?: string; provinsi_id?: string; provinsi_name?: string; kabupaten_id?: string; kabupaten_name?: string; latitude?: number | string | null; longitude?: number | string | null; ktp_photo_url?: string | null; selfie_photo_url?: string | null } | null }>('/tenant/onboarding/mine', token);
}

export async function login(identifier: string, password: string) {
  const result = await request<{ token?: string; user?: AuthUser; message?: string }>(
    '/auth/user/login',
    undefined,
    { method: 'POST', body: JSON.stringify({ identifier: identifier.trim(), password }) },
  );
  if (!result.token || !result.user) throw new Error('Server tidak mengirim sesi pengguna yang lengkap.');
  await SecureStore.setItemAsync(TOKEN_KEY, result.token);
  const user = await fetchCurrentUser(result.token).catch(() => null) || result.user;
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  return { token: result.token, user };
}

export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  const result = await request<{ message?: string }>('/auth/user/request-password-reset', undefined, {
    method: 'POST',
    body: JSON.stringify({ email: email.trim() }),
  });
  return { message: result?.message || 'Jika email terdaftar, tautan pengaturan password akan dikirim.' };
}

export async function fetchCurrentUser(token: string): Promise<AuthUser | null> {
  const response = await request<{ user?: AuthUser | null }>('/auth/user/me', token);
  const user = response?.user ?? null;
  if (user) await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  return user;
}

export async function readToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function readUser() {
  const value = await SecureStore.getItemAsync(USER_KEY);
  if (!value) return null;
  try { return JSON.parse(value) as AuthUser; } catch { return null; }
}

export async function clearToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}

export async function fetchCompanyDashboardProfile(token: string): Promise<CompanyDashboardProfile | null> {
  const response = await request<any>('/core/company/me', token);
  const payload = response?.data ?? response;
  return payload && typeof payload === 'object' ? payload as CompanyDashboardProfile : null;
}

export async function fetchSystemLogo(): Promise<string | null> {
  const response = await request<any>('/system/company');
  const payload = response?.data ?? response;
  const logo = typeof payload?.logo_url === 'string' ? payload.logo_url.trim() : '';
  if (!logo) return null;
  if (/^https?:\/\//i.test(logo)) {
    try {
      const parsed = new URL(logo);
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        return `${API_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
      return logo;
    } catch {
      return logo;
    }
  }
  return `${API_ORIGIN}/${logo.replace(/^\/+/, '')}`;
}

export async function fetchProducts(token: string, context: { tenantId?: string; unitUuid?: string }, search = '') {
  const params = new URLSearchParams();
  if (context.tenantId) params.set('tenant_id', context.tenantId);
  if (context.unitUuid) params.set('unit_uuid', context.unitUuid);
  if (search.trim()) params.set('search', search.trim());
  const response = await request<any>(`/products?${params.toString()}`, token);
  let payload = response;
  for (let depth = 0; depth < 4; depth += 1) {
    if (Array.isArray(payload)) return payload as Product[];
    payload = payload?.data ?? payload?.items ?? payload?.products ?? payload?.rows;
  }
  return [];
}

function unwrapPublicList(payload: any): any[] {
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(payload)) return payload;
    payload = payload?.data ?? payload?.items ?? payload?.products ?? payload?.rows;
  }
  return [];
}

export async function fetchMarketplaceCategories(): Promise<MarketplaceCategory[]> {
  const rows = unwrapPublicList(await request<any>('/marketplace/categories'));
  return rows.filter((item) => item?.id != null && typeof item?.name === 'string').map((item) => ({ id: item.id, name: item.name }));
}

export async function fetchMarketplaceAnnouncements(): Promise<MarketplaceAnnouncement[]> {
  const payload = await request<any>('/public/system/marketplace/header-announcements');
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
  return rows
    .filter((item: any) => typeof item?.message === 'string' && item.message.trim())
    .map((item: any, index: number) => ({ id: String(item.id ?? `announcement-${index}`), message: item.message.trim() }));
}

export async function fetchPublicMarketplaceEvents(): Promise<MarketplaceEvent[]> {
  const payload = await request<any>('/events/public');
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
  return rows
    .filter((item: any) => item?.id != null && typeof (item?.slug ?? item?.event_slug) === 'string')
    .map((item: any) => ({ id: item.id, slug: item.slug ?? item.event_slug, name: item.name ?? item.event_name ?? 'Event' }));
}

export async function fetchMarketplaceBrands(): Promise<MarketplaceBrand[]> {
  const payload = await request<any>('/marketplace/brands');
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
  return rows
    .map((item: any) => ({
      id: item?.id ?? item?.brand_id ?? item?.uuid,
      name: item?.name ?? item?.brand_name ?? item?.nama,
    }))
    .filter((item: any) => item.id != null && typeof item.name === 'string' && item.name.trim())
    .map((item: any) => ({ id: item.id, name: item.name.trim() }));
}

export async function fetchMarketplaceProvinces(): Promise<Array<{ id: string; name: string }>> {
  const payload = await request<any>('/wilayah/provinsi');
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
  return rows
    .map((item: any) => ({ id: String(item?.id ?? item?.provinsi_id ?? item?.uuid ?? ''), name: item?.name ?? item?.nama ?? item?.nama_provinsi }))
    .filter((item: any) => item.id && typeof item.name === 'string' && item.name.trim())
    .map((item: any) => ({ id: item.id, name: item.name.trim() }));
}

export async function fetchMarketplaceRegencies(provinceId: string): Promise<Array<{ id: string; name: string }>> {
  const payload = await request<any>(`/wilayah/kabupaten?provinsi_id=${encodeURIComponent(provinceId)}`);
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
  return rows
    .map((item: any) => ({ id: String(item?.id ?? item?.kabupaten_id ?? item?.uuid ?? ''), name: item?.name ?? item?.nama ?? item?.nama_kabupaten }))
    .filter((item: any) => item.id && typeof item.name === 'string' && item.name.trim())
    .map((item: any) => ({ id: item.id, name: item.name.trim() }));
}

export function hasRFQMarketplaceAccess(user: AuthUser | null | undefined): boolean {
  if (!user) return false;
  const hasMode = (mode: 'COMPANY' | 'TENANT') => {
    const contextId = mode === 'COMPANY' ? user.company_id ?? user.company_uuid : user.tenant_id ?? user.tenantId;
    if (!contextId) return false;
    const requiredRole = mode === 'COMPANY' ? 'owner' : 'seller';
    return (user.roles ?? []).some((role) => {
      const roleScope = String(role.scope_code ?? role.scope ?? '').trim().toUpperCase();
      const sameCompany = mode !== 'COMPANY' || role.source !== 'company' || String(role.company_id ?? '') === String(user.company_id ?? user.company_uuid ?? '');
      return sameCompany && roleScope === mode && String(role.name ?? '').trim().toLowerCase() === requiredRole;
    });
  };
  return hasMode('COMPANY') || hasMode('TENANT');
}

export function getMarketplaceWebUrl(path: string): string {
  const configured = process.env.EXPO_PUBLIC_WEB_URL?.trim();
  try {
    const origin = new URL(configured || API_ORIGIN);
    if (!configured && origin.port === '4000') origin.port = '3000';
    return `${origin.origin}/${path.replace(/^\/+/, '')}`;
  } catch {
    return `${API_ORIGIN}/${path.replace(/^\/+/, '')}`;
  }
}

export async function fetchMarketplaceProductTypes(categoryId: string | number): Promise<MarketplaceProductType[]> {
  const rows = unwrapPublicList(await request<any>(`/marketplace/product-types?category_id=${encodeURIComponent(String(categoryId))}`));
  return rows.filter((item) => item?.id != null && typeof item?.name === 'string').map((item) => ({ id: item.id, name: item.name, product_category_id: item.product_category_id }));
}

export async function fetchMarketplaceHeroBanners(): Promise<MarketplaceHeroSlide[]> {
  const rows = unwrapPublicList(await request<any>('/public/system/marketplace/hero-banners'));
  return rows.filter((item) => typeof item?.image_url === 'string' && item.image_url.trim()).map((item, index) => ({
    id: item.id ?? `hero-${index}`,
    image_url: item.image_url.trim(),
    image_alt: item.image_alt ?? item.title ?? null,
    title: item.title ?? null,
    subtitle: item.subtitle ?? null,
    button_text: item.button_text ?? null,
    button_url: item.button_url ?? null,
  }));
}

export async function fetchPublicProducts(search = ''): Promise<Product[]> {
  const [productsResult, assembledResult] = await Promise.allSettled([
    request<any>('/products/public/list'),
    request<any>('/assembled-products/public/list'),
  ]);
  const products = productsResult.status === 'fulfilled' ? unwrapPublicList(productsResult.value) : [];
  const assembled = assembledResult.status === 'fulfilled' ? unwrapPublicList(assembledResult.value) : [];
  if (productsResult.status === 'rejected' && assembledResult.status === 'rejected') {
    throw productsResult.reason instanceof Error ? productsResult.reason : new Error('Katalog produk gagal dimuat.');
  }

  const query = search.trim().toLocaleLowerCase('id-ID');
  const normalize = (items: any[], source: 'normal' | 'assembled') => items.map((item, index): Product => ({
      ...item,
      id: item.id ?? item.product_uuid ?? item.uuid ?? `${source}-product-${index}`,
      slug: item.slug ?? item.product_slug ?? item.seo_slug ?? String(item.id ?? item.product_uuid ?? item.uuid ?? ''),
      name: item.name ?? item.nama_produk ?? item.product_name ?? item.product?.name ?? 'Produk',
      description: item.description ?? item.deskripsi ?? item.product?.description,
      price: item.price ?? item.base_price ?? item.min_price ?? item.harga ?? item.costing?.estimated_price ?? item.cost_estimate,
      image_url: item.image_url ?? item.thumbnail ?? item.image ?? item.product?.image_url,
      source: item.source ?? source,
      product_source: item.product_source ?? (source === 'assembled' ? 'ASSEMBLED' : 'PRODUCT'),
    }));
  return [...normalize(products, 'normal'), ...normalize(assembled, 'assembled')]
    .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
    .filter((item) => !query || `${item.name} ${item.description ?? ''} ${item.brand_name ?? ''} ${item.store_name ?? item.company_unit_name ?? item.tenant_name ?? ''}`.toLocaleLowerCase('id-ID').includes(query));
}

export async function fetchProductDiscovery(type: ProductDiscoveryType, limit = 20): Promise<Product[]> {
  const rows = unwrapPublicList(await request<any>(`/marketplace/product-recommendation/discovery/${type}?limit=${limit}`));
  return rows.map((item, index): Product => ({
    ...item,
    id: item.id ?? `${type.toLowerCase()}-${index}`,
    slug: item.slug ?? item.product_slug ?? String(item.id ?? ''),
    name: item.name ?? 'Produk',
    price: item.price ?? item.final_price ?? item.base_price ?? item.min_price ?? item.costing?.estimated_price ?? item.cost_estimate,
    image_url: item.image_url ?? item.image ?? item.thumbnail,
    source: item.product_source === 'ASSEMBLED' ? 'assembled' : 'normal',
    product_source: item.product_source === 'ASSEMBLED' ? 'ASSEMBLED' : 'PRODUCT',
  }));
}

export async function fetchPublicProductDetail(identifier: string, preferredSource?: string): Promise<PublicProductDetail> {
  const sources = preferredSource?.toUpperCase() === 'ASSEMBLED'
    ? ['assembled', 'product']
    : ['product', 'assembled'];
  let lastError: unknown;
  for (const source of sources) {
    try {
      const response = await request<any>(`/${source === 'assembled' ? 'assembled-products' : 'products'}/public/${encodeURIComponent(identifier)}`);
      const payload = response?.data ?? response;
      const product = payload?.product ?? payload;
      if (!product || typeof product !== 'object') continue;
      const productSource = source === 'assembled' ? 'ASSEMBLED' : 'PRODUCT';
      const seller = payload?.tenant ?? payload?.store ?? null;
      return {
        product: { ...product, product_source: productSource, source: source === 'assembled' ? 'assembled' : 'normal' },
        seller,
      };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Produk tidak ditemukan atau sudah tidak tersedia.');
}

export async function recordPublicProductView(productId: string, productSource: 'PRODUCT' | 'ASSEMBLED', token?: string) {
  return request('/marketplace/product-recommendation/views', token, {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, product_source: productSource, session_id: marketplaceViewSessionId }),
  });
}

export async function fetchPublicProductActivity(productId: string, productSource: 'PRODUCT' | 'ASSEMBLED') {
  return request<{ sold_count?: number; recent_views?: number }>(`/marketplace/product-recommendation/activity/${encodeURIComponent(productId)}?productSource=${productSource}`);
}

export async function fetchSimilarProducts(productId: string, productSource: 'PRODUCT' | 'ASSEMBLED') {
  const response = await request<any>(`/marketplace/product-recommendation/SIMILAR_PRODUCTS/products?productId=${encodeURIComponent(productId)}&productSource=${productSource}`);
  return unwrapPublicList(response).map((item): Product => ({
    ...item,
    id: item.id,
    slug: item.slug ?? String(item.id),
    name: item.name ?? 'Produk',
    price: item.price ?? item.final_price ?? item.base_price ?? item.min_price,
    image_url: item.image_url ?? item.image,
    source: item.product_source === 'ASSEMBLED' ? 'assembled' : 'normal',
    product_source: item.product_source === 'ASSEMBLED' ? 'ASSEMBLED' : 'PRODUCT',
  }));
}

export async function fetchPublicStoreProducts(ownerType: 'tenant' | 'unit', ownerId: string) {
  const response = await request<any>(`/products/public/store/${ownerType}/${encodeURIComponent(ownerId)}`);
  const payload = response?.data ?? response;
  const items = Array.isArray(payload?.products) ? payload.products : [];
  return items.map((item: any): Product => ({
    ...item,
    id: item.id,
    slug: item.slug ?? String(item.id),
    name: item.name ?? 'Produk',
    price: item.price ?? item.base_price ?? item.min_price,
    image_url: item.image_url ?? item.image,
    source: 'normal',
    product_source: 'PRODUCT',
  }));
}

export async function fetchPublicStoreProfile(ownerType: 'tenant' | 'unit', ownerId: string) {
  const response = await request<any>(`/products/public/store/${ownerType}/${encodeURIComponent(ownerId)}`);
  const payload = response?.data ?? response;
  const store = payload?.store;
  if (!store) throw new Error('Profil toko tidak ditemukan.');
  return store as { id?: string; owner_type?: 'tenant' | 'unit'; name?: string; parent_company_name?: string; [key: string]: unknown };
}

export async function fetchPublicStoreListing(ownerType: 'tenant' | 'unit', ownerId: string) {
  const [storeResponse, assembledResponse] = await Promise.all([
    request<any>(`/products/public/store/${ownerType}/${encodeURIComponent(ownerId)}`),
    request<any>('/assembled-products/public/list').catch(() => null),
  ]);
  const payload = storeResponse?.data ?? storeResponse;
  const store = payload?.store ?? null;
  if (!store) throw new Error('Etalase tenant atau unit usaha tidak ditemukan.');

  const ownerProducts = Array.isArray(payload?.products) ? payload.products : [];
  const assembledProducts = unwrapPublicList(assembledResponse).filter((item) =>
    String(ownerType === 'unit' ? item.unit_uuid ?? '' : item.tenant_id ?? '') === String(ownerId),
  );
  const products: Product[] = [
    ...ownerProducts.map((item: any): Product => ({
      ...item,
      id: item.id,
      slug: item.slug ?? String(item.id),
      name: item.name ?? 'Produk',
      price: item.price ?? item.base_price ?? item.min_price,
      image_url: item.image_url ?? item.thumbnail ?? item.image,
      store_name: store.name,
      source: 'normal',
      product_source: 'PRODUCT',
    })),
    ...assembledProducts.map((item: any): Product => ({
      ...item,
      id: item.id,
      slug: item.slug ?? String(item.id),
      name: item.name ?? 'Produk rakitan',
      price: item.final_price ?? item.cost_estimate ?? item.costing?.estimated_price ?? item.price,
      image_url: item.image_url ?? item.image,
      store_name: store.name,
      source: 'assembled',
      product_source: 'ASSEMBLED',
    })),
  ].sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());

  return { store, products };
}

export function productImageUrl(product: Product) {
  const image = product.image_url || product.image || product.thumbnail_url;
  if (!image) return undefined;
  if (/^(https?:|data:)/i.test(image)) return image;
  return `${API_ORIGIN}/${image.replace(/^\/+/, '')}`;
}
