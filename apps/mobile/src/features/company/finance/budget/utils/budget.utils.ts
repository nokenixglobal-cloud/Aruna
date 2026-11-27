//=====================================================================
//apps\mobile\src\features\company\finance\budget\utils\budget.utils.ts
//=====================================================================
import type { Budget, BudgetAllocation, BudgetEntity, BudgetFormAllocation, BudgetFormCategory, BudgetFormItem, BudgetHistoryItem, BudgetStatus } from '../types/budget.types';

export function unwrapList<T>(value: any): T[] {
  let payload = value;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(payload)) return payload as T[];
    payload = payload?.data ?? payload?.items ?? payload?.rows ?? payload?.budgets ?? payload?.periods ?? payload?.categories ?? payload?.history;
  }
  return [];
}

export function unwrapObject<T>(value: any): T {
  let payload = value;
  for (let depth = 0; depth < 4; depth += 1) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) break;
    if (payload.data && typeof payload.data === 'object') payload = payload.data;
    else break;
  }
  return payload as T;
}

export function formatBudgetCurrency(value?: number | null) {
  return `Rp ${(Number(value) || 0).toLocaleString('id-ID')}`;
}

export function budgetPeriodLabel(month?: number | null, year?: number | null) {
  if (!month || !year) return 'Periode tidak tersedia';
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

export function budgetStatusLabel(status?: BudgetStatus | string | null) {
  const labels: Record<string, string> = { draft: 'Draft', prepared: 'Disiapkan', active: 'Aktif', closed: 'Ditutup', revised: 'Direvisi' };
  return status ? labels[status] ?? status : 'Tidak diketahui';
}

export function budgetTotal(budget: Pick<Budget, 'total_budget' | 'total_amount' | 'budget_amount' | 'allocations'>) {
  const explicit = Number(budget.total_budget ?? budget.total_amount ?? budget.budget_amount);
  if (Number.isFinite(explicit) && explicit > 0) return explicit;
  return (budget.allocations ?? []).reduce((sum, allocation) => sum + (allocation.items ?? []).reduce((items, item) => items + Number(item.budget_amount ?? 0), 0), 0);
}

export function budgetRealization(budget: Pick<Budget, 'total_realization' | 'allocations'>) {
  const explicit = Number(budget.total_realization);
  if (Number.isFinite(explicit) && explicit > 0) return explicit;
  return (budget.allocations ?? []).reduce((sum, allocation) => sum + (allocation.items ?? []).reduce((items, item) => items + Number(item.realization_total ?? 0), 0), 0);
}

export function budgetMonthKey(year?: number | null, month?: number | null) {
  return year && month ? `${Number(year)}-${String(Number(month)).padStart(2, '0')}` : '';
}

export function sortedBudgetAllocations(allocations?: BudgetAllocation[]) {
  return [...(allocations ?? [])].sort((a, b) => a.name.localeCompare(b.name, 'id'));
}

export function createBudgetPayload(allocations: BudgetFormAllocation[]) {
  return allocations.map((allocation) => ({
    name: allocation.name,
    company_unit_uuid: allocation.company_unit_uuid,
    items: allocation.categories.flatMap((category) => category.items
      .filter((item) => Number(item.budget_amount) > 0)
      .map((item) => ({
        expense_category_id: item.expense_category_id,
        expense_type_id: item.expense_type_id,
        budget_amount: Number(item.budget_amount),
        description: item.note.trim() || undefined,
      }))),
  })).filter((allocation) => allocation.items.length > 0);
}

export function makeBudgetEntity(id: string, name: string, companyUnitUuid: string | null): BudgetEntity {
  return { id, name, company_unit_uuid: companyUnitUuid };
}

export function budgetToFormAllocations(allocations?: BudgetAllocation[]): BudgetFormAllocation[] {
  return (allocations ?? []).map((allocation, index) => {
    const groups = new Map<string, BudgetFormCategory>();
    for (const item of allocation.items ?? []) {
      const categoryId = String(item.expense_category_id ?? '');
      if (!categoryId) continue;
      const group = groups.get(categoryId) ?? { category_id: categoryId, category_name: String(item.expense_category_name ?? 'Kategori'), items: [] };
      group.items.push({
        expense_category_id: categoryId,
        expense_category_name: group.category_name,
        expense_type_id: String(item.expense_type_id ?? ''),
        expense_type_name: String(item.expense_type_name ?? 'Jenis pengeluaran'),
        expense_type_description: item.expense_type_description ?? null,
        budget_amount: String(Number(item.budget_amount ?? 0)),
        note: String(item.note ?? ''),
      });
      groups.set(categoryId, group);
    }
    return { local_id: String(allocation.id || `allocation-${index}`), name: allocation.name, company_unit_uuid: allocation.company_unit_uuid ?? null, categories: [...groups.values()] };
  });
}

export function latestBudgetHistory(history: BudgetHistoryItem[]) {
  return [...history].sort((a, b) => Number(b.version ?? 0) - Number(a.version ?? 0))[0] ?? null;
}
