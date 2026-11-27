import { getBrands } from '../brands/services/brand.service';
import { apiRequest } from '@/lib/api';
import { getCustomerTypes } from '../customer-types/services/customer-type.service';
import { getPaymentMethods } from '../payment-methods/services/payment-method.service';
import { loadProductConfiguration } from '../product-configuration/services/product-configuration.service';
import { getProductUnits } from '../product-units/services/product-unit.service';
import { getShowcases } from '../showcases/services/showcase.service';
import { getWarehouses } from '../warehouse/services/warehouse.service';
import { getUnitPayments } from '../payment/services/unit-payment.service';
import type { ConfigurationScope } from '../types/configuration.types';

function rows(value: any): any[] {
  const data = value?.data ?? value?.items ?? value;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

async function getTenantCashAccountCount(token: string, tenantId: string) {
  const result = await apiRequest<any>('/company/accounting/cash-accounts', token);
  return rows(result).filter((item) => {
    const ownerId = item?.tenant_id ?? item?.tenantId;
    return !ownerId || String(ownerId) === tenantId;
  }).length;
}

/** Load module-owned data for the configuration hub's compact summary cards. */
export async function getConfigurationOverview(token: string, scope: ConfigurationScope) {
  const shared = { contextUuid: scope.contextUuid, contextName: '', mode: scope.mode };
  const results = await Promise.allSettled([
    getBrands(token, shared),
    getCustomerTypes(token, { ...shared, companyId: scope.companyId }),
    loadProductConfiguration(token, { ...shared, companyId: scope.companyId }),
    getProductUnits(token, shared),
    getWarehouses(token, shared),
    getShowcases(token, shared),
    scope.mode === 'TENANT' ? getTenantCashAccountCount(token, scope.contextUuid) : getUnitPayments(token, shared),
    scope.mode === 'TENANT' ? getPaymentMethods(token, { contextUuid: scope.contextUuid, contextName: '' }) : Promise.resolve(null),
  ]);
  const value = <T,>(index: number): T | null => results[index].status === 'fulfilled' ? results[index].value as T : null;
  const brands = value<any[]>(0) ?? [];
  const customers = value<any[]>(1) ?? [];
  const product = value<{ categories: any[]; types: any[] }>(2);
  const units = value<any[]>(3) ?? [];
  const warehouses = value<any[]>(4) ?? [];
  const showcases = value<any[]>(5) ?? [];
  const primaryPayment = value<any>(6);
  const methods = value<any[]>(7) ?? [];
  const payments = scope.mode === 'TENANT'
    ? primaryPayment ?? 0
    : (primaryPayment?.accounts?.length ?? 0) + (primaryPayment?.methods?.length ?? 0);
  return {
    masterData: brands.length + (product?.categories.length ?? 0) + (product?.types.length ?? 0) + units.length,
    customers: customers.length,
    operations: warehouses.length + showcases.length,
    payments: payments + methods.length,
    active: results.filter((result) => result.status === 'fulfilled').length,
  };
}
