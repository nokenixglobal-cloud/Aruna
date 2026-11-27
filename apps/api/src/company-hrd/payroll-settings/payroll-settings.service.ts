import { BadRequestException, Inject, Injectable } from '@nestjs/common';

type PayrollFixedComponent = { id: string; name: string; amount: number };
type PayrollVariableAllowance = {
  enabled: boolean;
  attendance_daily_rate: number;
  overtime_hourly_rate: number;
};
type PayrollSalaryStructure = {
  jabatan_id: string;
  base_salary: number;
  components: PayrollFixedComponent[];
  variable_allowance: PayrollVariableAllowance;
  taxable: boolean;
};
type PayrollSettings = { salary_structures: PayrollSalaryStructure[] };
type PayrollPosition = { id: string; name: string };
type LegacyComponent = {
  id: string;
  name: string;
  category: string;
  calculation_basis?: string;
};
type JsonRecord = Record<string, unknown>;
type QueryResult<T> = { rows: T[] };
type PgClient = {
  query<T>(sql: string, values?: unknown[]): Promise<QueryResult<T>>;
  release(): void;
};
type PgPool = {
  connect(): Promise<PgClient>;
  query<T>(sql: string, values?: unknown[]): Promise<QueryResult<T>>;
};

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nonNegativeAmount(value: unknown, label: string) {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000_000_000) {
    throw new BadRequestException(
      `${label} harus berupa angka nol atau lebih.`,
    );
  }
  return amount;
}

function emptyVariableAllowance(): PayrollVariableAllowance {
  return { enabled: false, attendance_daily_rate: 0, overtime_hourly_rate: 0 };
}

function normalizeSettings(value: unknown): PayrollSettings {
  if (!isRecord(value)) {
    throw new BadRequestException('Pengaturan gaji belum lengkap.');
  }
  const legacyCatalog = new Map<string, LegacyComponent>();
  if (Array.isArray(value.components)) {
    for (const item of value.components) {
      if (
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string'
      ) {
        legacyCatalog.set(item.id, {
          id: item.id,
          name: item.name,
          category:
            typeof item.category === 'string'
              ? item.category
              : 'FIXED_ALLOWANCE',
          calculation_basis:
            typeof item.calculation_basis === 'string'
              ? item.calculation_basis
              : 'MANUAL',
        });
      }
    }
  }
  const rawStructures = Array.isArray(value.salary_structures)
    ? value.salary_structures
    : [];
  const positionIds = new Set<string>();
  const salaryStructures = rawStructures.map((item, index) => {
    if (!isRecord(item) || typeof item.jabatan_id !== 'string') {
      throw new BadRequestException(
        `Template jabatan ke-${index + 1} tidak valid.`,
      );
    }
    const jabatanId = item.jabatan_id.trim();
    if (!jabatanId || positionIds.has(jabatanId)) {
      throw new BadRequestException('Jabatan template harus unik.');
    }
    positionIds.add(jabatanId);
    const baseSalary = nonNegativeAmount(
      item.base_salary,
      'Nominal gaji pokok',
    );
    const rawComponents = Array.isArray(item.components) ? item.components : [];
    const hasLegacyAssignments = rawComponents.some(
      (component) =>
        isRecord(component) && typeof component.component_id === 'string',
    );
    let components: PayrollFixedComponent[];
    let variableAllowance = emptyVariableAllowance();

    if (hasLegacyAssignments) {
      const fixed: PayrollFixedComponent[] = [];
      for (const assignment of rawComponents) {
        if (
          !isRecord(assignment) ||
          typeof assignment.component_id !== 'string'
        )
          continue;
        const catalogItem = legacyCatalog.get(assignment.component_id);
        if (!catalogItem) continue;
        const amount = nonNegativeAmount(
          assignment.amount,
          `Nominal ${catalogItem.name}`,
        );
        if (
          catalogItem.category === 'VARIABLE_ALLOWANCE' &&
          catalogItem.calculation_basis === 'ATTENDANCE_DAY'
        ) {
          variableAllowance.enabled = true;
          variableAllowance.attendance_daily_rate += amount;
        } else if (
          catalogItem.category === 'VARIABLE_ALLOWANCE' &&
          catalogItem.calculation_basis === 'APPROVED_OVERTIME_HOUR'
        ) {
          variableAllowance.enabled = true;
          variableAllowance.overtime_hourly_rate += amount;
        } else {
          fixed.push({ id: catalogItem.id, name: catalogItem.name, amount });
        }
      }
      components = fixed;
    } else {
      components = rawComponents.map((component, componentIndex) => {
        if (!isRecord(component)) {
          throw new BadRequestException(
            `Komponen jabatan ke-${componentIndex + 1} tidak valid.`,
          );
        }
        const id = typeof component.id === 'string' ? component.id.trim() : '';
        const name =
          typeof component.name === 'string' ? component.name.trim() : '';
        if (!id || id.length > 80 || !name || name.length > 100) {
          throw new BadRequestException(
            `Nama komponen jabatan ke-${componentIndex + 1} wajib diisi.`,
          );
        }
        return {
          id,
          name,
          amount: nonNegativeAmount(component.amount, `Nominal ${name}`),
        };
      });
    }

    const componentIds = new Set<string>();
    const componentNames = new Set<string>();
    for (const component of components) {
      const normalizedName = component.name.trim().toLocaleLowerCase('id-ID');
      if (
        componentIds.has(component.id) ||
        componentNames.has(normalizedName)
      ) {
        throw new BadRequestException(
          `Nama komponen pada jabatan ${jabatanId} harus unik.`,
        );
      }
      componentIds.add(component.id);
      componentNames.add(normalizedName);
    }

    if (isRecord(item.variable_allowance)) {
      variableAllowance = {
        enabled:
          item.variable_allowance.enabled === true || variableAllowance.enabled,
        attendance_daily_rate: nonNegativeAmount(
          item.variable_allowance.attendance_daily_rate ??
            variableAllowance.attendance_daily_rate,
          'Tarif tunjangan kehadiran',
        ),
        overtime_hourly_rate: nonNegativeAmount(
          item.variable_allowance.overtime_hourly_rate ??
            variableAllowance.overtime_hourly_rate,
          'Tarif tunjangan lembur',
        ),
      };
    }

    return {
      jabatan_id: jabatanId,
      base_salary: baseSalary,
      components,
      variable_allowance: variableAllowance,
      taxable: typeof item.taxable === 'boolean' ? item.taxable : true,
    };
  });

  return { salary_structures: salaryStructures };
}

@Injectable()
export class PayrollSettingsService {
  constructor(@Inject('PG_POOL') private readonly pool: PgPool) {}

  private async listPositions(
    companyId: string,
    client: PgClient | PgPool,
    includeInactive = false,
  ) {
    const result = await client.query<PayrollPosition>(
      `SELECT id, name
       FROM companies.company_jabatan
       WHERE company_id = $1::uuid AND ($2::boolean = TRUE OR is_active = TRUE)
       ORDER BY name ASC`,
      [companyId, includeInactive],
    );
    return result.rows.map((row) => ({ id: String(row.id), name: row.name }));
  }

  private validatePositionReferences(
    settings: PayrollSettings,
    positions: PayrollPosition[],
  ) {
    const available = new Set(positions.map((position) => position.id));
    if (
      settings.salary_structures.some((item) => !available.has(item.jabatan_id))
    ) {
      throw new BadRequestException(
        'Template berisi jabatan yang bukan milik Company ini.',
      );
    }
  }

  async list(companyId: string) {
    const client = await this.pool.connect();
    try {
      const [identity, saved, positions, allPositions] = await Promise.all([
        client.query<{ company_name: string }>(
          'SELECT company_name FROM companies.company WHERE id = $1::uuid LIMIT 1',
          [companyId],
        ),
        client.query<{ settings: unknown }>(
          'SELECT settings FROM companies.company_payroll_settings WHERE company_id = $1::uuid AND unit_uuid IS NULL LIMIT 1',
          [companyId],
        ),
        this.listPositions(companyId, client),
        this.listPositions(companyId, client, true),
      ]);
      const settings = saved.rows.length
        ? normalizeSettings(saved.rows[0].settings)
        : { salary_structures: [] };
      const validIds = new Set(allPositions.map((position) => position.id));
      return {
        data: {
          company_name: identity.rows[0]?.company_name ?? 'Company',
          configured: saved.rows.length > 0,
          positions,
          settings: {
            salary_structures: settings.salary_structures.filter((item) =>
              validIds.has(item.jabatan_id),
            ),
          },
        },
      };
    } finally {
      client.release();
    }
  }

  async saveCompany(companyId: string, userId: string, input: unknown) {
    const settings = normalizeSettings(input);
    const positions = await this.listPositions(companyId, this.pool, true);
    this.validatePositionReferences(settings, positions);
    const result = await this.pool.query<{
      settings: PayrollSettings;
      updated_at: string;
    }>(
      `INSERT INTO companies.company_payroll_settings (company_id, unit_uuid, settings, created_by, updated_by)
       VALUES ($1::uuid, NULL, $2::jsonb, NULLIF($3, '')::uuid, NULLIF($3, '')::uuid)
       ON CONFLICT (company_id) WHERE unit_uuid IS NULL
       DO UPDATE SET settings = EXCLUDED.settings, updated_by = EXCLUDED.updated_by, updated_at = NOW()
       RETURNING settings, updated_at`,
      [companyId, JSON.stringify(settings), userId],
    );
    return {
      message: 'Pengaturan gaji jabatan berhasil disimpan.',
      data: result.rows[0],
    };
  }
}
