import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
type FixedComponent = { id: string; name: string; amount: number };
type SalaryStructure = {
  jabatan_id: string;
  base_salary: number;
  components: FixedComponent[];
  variable_allowance: {
    enabled: boolean;
    attendance_daily_rate: number;
    overtime_hourly_rate: number;
  };
  taxable: boolean;
};
type QueryResult<T> = { rows: T[] };
type PgClient = {
  query<T>(sql: string, values?: unknown[]): Promise<QueryResult<T>>;
  release(): void;
};
type PgPool = {
  connect(): Promise<PgClient>;
  query<T>(sql: string, values?: unknown[]): Promise<QueryResult<T>>;
};
type PreviewItem = {
  manpower_id: string;
  employee_name: string;
  jabatan_id: string | null;
  jabatan_name: string;
  placement_name: string;
  ready: boolean;
  issue: string | null;
  base_salary: number;
  fixed_components: FixedComponent[];
  fixed_total: number;
  attendance_days: number;
  attendance_daily_rate: number;
  attendance_amount: number;
  approved_overtime_minutes: number;
  overtime_hourly_rate: number;
  overtime_amount: number;
  taxable: boolean;
  gross_amount: number;
};

function resolvePeriod(value: unknown) {
  const period = typeof value === 'string' ? value.trim() : '';
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(period);
  if (!match)
    throw new BadRequestException('Periode harus menggunakan format YYYY-MM.');
  const year = Number(match[1]);
  const month = Number(match[2]);
  const start = `${match[1]}-${match[2]}-01`;
  const end = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
  const next = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
  return { period, start, end, next };
}

function validAmount(value: unknown) {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) && amount >= 0 ? amount : 0;
}

@Injectable()
export class PayrollService {
  constructor(@Inject('PG_POOL') private readonly pool: PgPool) {}

  private async calculatePreview(
    client: PgClient,
    companyId: string,
    period: string,
  ) {
    const dates = resolvePeriod(period);
    const [settingsResult, employeeResult, attendanceResult, runResult] =
      await Promise.all([
        client.query<{ settings: { salary_structures?: SalaryStructure[] } }>(
          `SELECT settings FROM companies.company_payroll_settings
         WHERE company_id = $1::uuid AND unit_uuid IS NULL LIMIT 1`,
          [companyId],
        ),
        client.query<{
          id: string;
          nama: string;
          jabatan_id: string | null;
          jabatan_name: string | null;
          placement_name: string;
        }>(
          `SELECT m.id, m.nama, m.jabatan_id, j.name AS jabatan_name,
                CASE
                  WHEN m.penempatan_type = 'unit' AND m.unit_usaha_id IS NOT NULL
                    THEN COALESCE(u.unit_name, 'Unit tidak ditemukan')
                  ELSE 'Kantor Pusat'
                END AS placement_name
         FROM companies.company_manpower m
         LEFT JOIN companies.company_jabatan j ON j.id = m.jabatan_id AND j.company_id = m.company_id
         LEFT JOIN companies.company_units u ON u.unit_uuid = m.unit_usaha_id AND u.company_id = m.company_id
         WHERE m.company_id = $1::uuid
           AND m.status = 'approved'
           AND m.employment_status = 'active'
         ORDER BY m.nama ASC`,
          [companyId],
        ),
        client.query<{
          manpower_id: string;
          attendance_days: number | string;
          approved_overtime_minutes: number | string;
        }>(
          `SELECT manpower_id,
                COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'hadir' AND jam_masuk IS NOT NULL)::int AS attendance_days,
                COALESCE(SUM(CASE WHEN lembur_status = 'approved' THEN GREATEST(COALESCE(lembur_menit, 0), 0) ELSE 0 END), 0)::int AS approved_overtime_minutes
         FROM companies.company_absensi
         WHERE company_id = $1::uuid
           AND deleted_at IS NULL
           AND tanggal >= $2::date
           AND tanggal < $3::date
         GROUP BY manpower_id`,
          [companyId, dates.start, dates.next],
        ),
        client.query<{ id: string; status: string }>(
          `SELECT id, status FROM companies.company_payroll_runs
         WHERE company_id = $1::uuid AND period_start = $2::date LIMIT 1`,
          [companyId, dates.start],
        ),
      ]);

    const structures =
      settingsResult.rows[0]?.settings?.salary_structures ?? [];
    const structureByPosition = new Map(
      structures.map((structure) => [structure.jabatan_id, structure]),
    );
    const attendanceByManpower = new Map(
      attendanceResult.rows.map((row) => [row.manpower_id, row]),
    );
    const items: PreviewItem[] = employeeResult.rows.map((employee) => {
      const structure = employee.jabatan_id
        ? structureByPosition.get(employee.jabatan_id)
        : undefined;
      const attendance = attendanceByManpower.get(employee.id);
      const attendanceDays = Number(attendance?.attendance_days ?? 0);
      const overtimeMinutes = Number(
        attendance?.approved_overtime_minutes ?? 0,
      );
      const fixedComponents = (structure?.components ?? []).map(
        (component) => ({
          id: String(component.id),
          name: String(component.name),
          amount: validAmount(component.amount),
        }),
      );
      const fixedTotal = fixedComponents.reduce(
        (sum, item) => sum + item.amount,
        0,
      );
      const baseSalary = validAmount(structure?.base_salary);
      const variable = structure?.variable_allowance;
      const attendanceRate = variable?.enabled
        ? validAmount(variable.attendance_daily_rate)
        : 0;
      const overtimeRate = variable?.enabled
        ? validAmount(variable.overtime_hourly_rate)
        : 0;
      const attendanceAmount = Math.round(attendanceDays * attendanceRate);
      const overtimeAmount = Math.round((overtimeMinutes / 60) * overtimeRate);
      const gross = baseSalary + fixedTotal + attendanceAmount + overtimeAmount;
      const issue = !employee.jabatan_id
        ? 'Karyawan belum memiliki jabatan.'
        : !structure
          ? 'Template gaji jabatan belum diatur.'
          : null;
      return {
        manpower_id: employee.id,
        employee_name: employee.nama,
        jabatan_id: employee.jabatan_id,
        jabatan_name: employee.jabatan_name ?? 'Jabatan tidak ditemukan',
        placement_name: employee.placement_name,
        ready: !issue,
        issue,
        base_salary: baseSalary,
        fixed_components: fixedComponents,
        fixed_total: fixedTotal,
        attendance_days: attendanceDays,
        attendance_daily_rate: attendanceRate,
        attendance_amount: attendanceAmount,
        approved_overtime_minutes: overtimeMinutes,
        overtime_hourly_rate: overtimeRate,
        overtime_amount: overtimeAmount,
        taxable: structure?.taxable ?? false,
        gross_amount: gross,
      };
    });

    return {
      period: dates.period,
      period_start: dates.start,
      period_end: dates.end,
      existing_run: runResult.rows[0] ?? null,
      employees: items,
      summary: {
        employee_count: items.length,
        ready_count: items.filter((item) => item.ready).length,
        needs_configuration_count: items.filter((item) => !item.ready).length,
        attendance_days: items.reduce(
          (sum, item) => sum + item.attendance_days,
          0,
        ),
        approved_overtime_minutes: items.reduce(
          (sum, item) => sum + item.approved_overtime_minutes,
          0,
        ),
        gross_total: items.reduce((sum, item) => sum + item.gross_amount, 0),
      },
    };
  }

  async preview(companyId: string, period: string) {
    resolvePeriod(period);
    const client = await this.pool.connect();
    try {
      return { data: await this.calculatePreview(client, companyId, period) };
    } finally {
      client.release();
    }
  }

  async createDraft(
    companyId: string,
    userId: string,
    period: string | undefined,
  ) {
    const dates = resolvePeriod(period);
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const existing = await client.query<{ id: string }>(
        `SELECT id FROM companies.company_payroll_runs
         WHERE company_id = $1::uuid AND period_start = $2::date FOR UPDATE`,
        [companyId, dates.start],
      );
      if (existing.rows.length) {
        throw new ConflictException(
          'Draft payroll untuk periode ini sudah dibuat.',
        );
      }
      const preview = await this.calculatePreview(
        client,
        companyId,
        dates.period,
      );
      if (!preview.employees.length) {
        throw new BadRequestException(
          'Belum ada karyawan aktif untuk periode ini.',
        );
      }
      const unconfigured = preview.employees.filter((item) => !item.ready);
      if (unconfigured.length) {
        throw new BadRequestException(
          `${unconfigured.length} karyawan belum memiliki jabatan atau template gaji yang lengkap. Lengkapi pengaturan sebelum membuat draft.`,
        );
      }
      const inserted = await client.query<{ id: string }>(
        `INSERT INTO companies.company_payroll_runs
          (company_id, period_start, period_end, status, employee_count, gross_total, created_by, updated_by)
         VALUES ($1::uuid, $2::date, $3::date, 'draft', $4, $5, NULLIF($6, '')::uuid, NULLIF($6, '')::uuid)
         RETURNING id`,
        [
          companyId,
          dates.start,
          dates.end,
          preview.summary.employee_count,
          preview.summary.gross_total,
          userId,
        ],
      );
      const runId = inserted.rows[0].id;
      for (const item of preview.employees) {
        await client.query(
          `INSERT INTO companies.company_payroll_run_items
            (run_id, company_id, manpower_id, employee_name, jabatan_id, jabatan_name, placement_name,
             base_salary, fixed_components, attendance_days, attendance_daily_rate,
             attendance_amount, approved_overtime_minutes, overtime_hourly_rate,
             overtime_amount, taxable, gross_amount)
           VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5::uuid, $6, $7,
             $8, $9::jsonb, $10, $11, $12, $13, $14, $15, $16, $17)`,
          [
            runId,
            companyId,
            item.manpower_id,
            item.employee_name,
            item.jabatan_id,
            item.jabatan_name,
            item.placement_name,
            item.base_salary,
            JSON.stringify(item.fixed_components),
            item.attendance_days,
            item.attendance_daily_rate,
            item.attendance_amount,
            item.approved_overtime_minutes,
            item.overtime_hourly_rate,
            item.overtime_amount,
            item.taxable,
            item.gross_amount,
          ],
        );
      }
      await client.query('COMMIT');
      return {
        message: 'Draft payroll berhasil dibuat.',
        data: { id: runId, period: dates.period, status: 'draft' },
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async detail(companyId: string, runId: string) {
    const client = await this.pool.connect();
    try {
      const run = await client.query<{
        id: string;
        period_start: string;
        period_end: string;
        status: string;
        employee_count: number;
        gross_total: string | number;
        created_at: string;
      }>(
        `SELECT id, period_start, period_end, status, employee_count, gross_total, created_at
         FROM companies.company_payroll_runs
         WHERE id = $1::uuid AND company_id = $2::uuid LIMIT 1`,
        [runId, companyId],
      );
      if (!run.rows.length)
        throw new NotFoundException('Draft payroll tidak ditemukan.');
      const items = await client.query(
        `SELECT i.id, i.manpower_id, i.employee_name, i.jabatan_id, i.jabatan_name,
                COALESCE(
                  i.placement_name,
                  CASE
                    WHEN m.penempatan_type = 'unit' AND m.unit_usaha_id IS NOT NULL
                      THEN COALESCE(u.unit_name, 'Unit tidak ditemukan')
                    ELSE 'Kantor Pusat'
                  END
                ) AS placement_name,
                i.base_salary, i.fixed_components, i.attendance_days,
                i.attendance_daily_rate, i.attendance_amount,
                i.approved_overtime_minutes, i.overtime_hourly_rate, i.overtime_amount,
                i.taxable, i.gross_amount
         FROM companies.company_payroll_run_items i
         LEFT JOIN companies.company_manpower m ON m.id = i.manpower_id AND m.company_id = i.company_id
         LEFT JOIN companies.company_units u ON u.unit_uuid = m.unit_usaha_id AND u.company_id = m.company_id
         WHERE i.run_id = $1::uuid AND i.company_id = $2::uuid
         ORDER BY i.employee_name ASC`,
        [runId, companyId],
      );
      return { data: { ...run.rows[0], items: items.rows } };
    } finally {
      client.release();
    }
  }
}
