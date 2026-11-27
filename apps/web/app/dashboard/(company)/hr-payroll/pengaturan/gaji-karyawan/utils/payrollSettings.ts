//=============================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\gaji-karyawan\utils\payrollSettings.ts
//=============================================================================================
import type { PayrollFixedComponent, PayrollSalaryStructure, PayrollSettings } from '../types/payrollSettings';

export function createDefaultPayrollSettings(): PayrollSettings {
  return { salary_structures: [] };
}

export function clonePayrollSettings(value: PayrollSettings): PayrollSettings {
  return { salary_structures: value.salary_structures.map((structure) => ({ ...structure, components: structure.components.map((item) => ({ ...item })), variable_allowance: { ...structure.variable_allowance } })) };
}

export function createPayrollComponent(): PayrollFixedComponent {
  return { id: globalThis.crypto?.randomUUID?.() ?? `component-${Date.now()}`, name: '', amount: 0 };
}

export function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value || 0);
}

export function createPositionStructure(positionId: string): PayrollSalaryStructure {
  return {
    jabatan_id: positionId,
    base_salary: 0,
    components: [],
    variable_allowance: { enabled: false, attendance_daily_rate: 0, overtime_hourly_rate: 0 },
    taxable: true,
  };
}

export function getPositionStructure(settings: PayrollSettings, positionId: string) {
  return settings.salary_structures.find((item) => item.jabatan_id === positionId) ?? createPositionStructure(positionId);
}
