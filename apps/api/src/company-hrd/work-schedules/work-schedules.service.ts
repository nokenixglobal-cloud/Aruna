import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

const DAYS = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
] as const;

type WorkDay = {
  day: string;
  enabled: boolean;
  start_time: string;
  end_time: string;
};
type WorkShift = { key: string; name: string; days: WorkDay[] };
type WorkSchedule = { grace_period_minutes: number; shifts: WorkShift[] };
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

function defaultSchedule(): WorkSchedule {
  return {
    grace_period_minutes: 0,
    shifts: [
      {
        key: 'SHIFT_1',
        name: 'Shift 1',
        days: DAYS.map((day, index) => ({
          day,
          enabled: index < 5,
          start_time: '08:00',
          end_time: '17:00',
        })),
      },
    ],
  };
}

function normalizeSchedule(value: unknown): WorkSchedule {
  if (!isRecord(value)) {
    throw new BadRequestException('Jadwal kerja belum lengkap.');
  }
  const grace = Number(value.grace_period_minutes ?? 0);
  if (!Number.isInteger(grace) || grace < 0 || grace > 180) {
    throw new BadRequestException(
      'Toleransi keterlambatan harus antara 0–180 menit.',
    );
  }
  const rawShifts = Array.isArray(value.shifts)
    ? value.shifts
    : Array.isArray(value.days)
      ? [{ key: 'SHIFT_1', name: 'Shift 1', days: value.days }]
      : null;
  if (!rawShifts || rawShifts.length < 1 || rawShifts.length > 3) {
    throw new BadRequestException('Jadwal harus memiliki 1 sampai 3 shift.');
  }

  const shifts = rawShifts.map((rawShift, shiftIndex) => {
    if (!isRecord(rawShift) || !Array.isArray(rawShift.days)) {
      throw new BadRequestException(
        `Jadwal Shift ${shiftIndex + 1} belum lengkap.`,
      );
    }
    const byDay = new Map<string, JsonRecord>();
    for (const rawDay of rawShift.days) {
      if (isRecord(rawDay)) {
        const dayKey =
          typeof rawDay.day === 'string' ? rawDay.day.toUpperCase() : '';
        byDay.set(dayKey, rawDay);
      }
    }
    const days = DAYS.map((key) => {
      const item = byDay.get(key);
      if (!item || typeof item.enabled !== 'boolean') {
        throw new BadRequestException(
          `Setiap hari pada Shift ${shiftIndex + 1} harus memiliki status aktif atau libur.`,
        );
      }
      const start = typeof item.start_time === 'string' ? item.start_time : '';
      const end = typeof item.end_time === 'string' ? item.end_time : '';
      if (
        item.enabled &&
        (!isClockTime(start) || !isClockTime(end) || start === end)
      ) {
        throw new BadRequestException(
          `Jam kerja ${key} pada Shift ${shiftIndex + 1} harus valid.`,
        );
      }
      return {
        day: key,
        enabled: item.enabled,
        start_time: start,
        end_time: end,
      };
    });
    if (!days.some((day) => day.enabled)) {
      throw new BadRequestException(
        `Pilih setidaknya satu hari kerja untuk Shift ${shiftIndex + 1}.`,
      );
    }
    return {
      key: `SHIFT_${shiftIndex + 1}`,
      name: `Shift ${shiftIndex + 1}`,
      days,
    };
  });
  return { grace_period_minutes: grace, shifts };
}

function isClockTime(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  return Boolean(match && Number(match[1]) <= 23 && Number(match[2]) <= 59);
}

@Injectable()
export class WorkSchedulesService {
  constructor(@Inject('PG_POOL') private readonly pool: PgPool) {}

  async list(companyId: string) {
    const client = await this.pool.connect();
    try {
      const [identityResult, companyResult, unitsResult] = await Promise.all([
        client.query<{ company_name: string }>(
          `SELECT company_name FROM companies.company WHERE id = $1::uuid LIMIT 1`,
          [companyId],
        ),
        client.query<{ schedule: unknown }>(
          `SELECT schedule FROM companies.company_work_schedules WHERE company_id = $1::uuid AND unit_uuid IS NULL LIMIT 1`,
          [companyId],
        ),
        client.query<{
          unit_uuid: string;
          unit_name: string;
          schedule: unknown;
        }>(
          `SELECT u.unit_uuid, u.unit_name, s.schedule
           FROM companies.company_units u
           LEFT JOIN companies.company_work_schedules s
             ON s.company_id = u.company_id AND s.unit_uuid = u.unit_uuid
           WHERE u.company_id = $1::uuid
           ORDER BY u.unit_name ASC`,
          [companyId],
        ),
      ]);
      const configuredCompany = companyResult.rows.length > 0;
      const companySchedule = configuredCompany
        ? normalizeSchedule(companyResult.rows[0].schedule)
        : defaultSchedule();
      return {
        data: {
          company_name: identityResult.rows[0]?.company_name ?? 'Company',
          company_schedule: companySchedule,
          company_configured: configuredCompany,
          units: unitsResult.rows.map((row) => ({
            unit_uuid: String(row.unit_uuid),
            unit_name: row.unit_name,
            configured: Boolean(row.schedule),
            inherits_company: !row.schedule,
            schedule: row.schedule
              ? normalizeSchedule(row.schedule)
              : companySchedule,
          })),
        },
      };
    } finally {
      client.release();
    }
  }

  async saveCompany(companyId: string, userId: string, input: unknown) {
    const schedule = normalizeSchedule(input);
    const result = await this.pool.query<{
      schedule: WorkSchedule;
      updated_at: string;
    }>(
      `INSERT INTO companies.company_work_schedules (company_id, unit_uuid, schedule, created_by, updated_by)
       VALUES ($1::uuid, NULL, $2::jsonb, NULLIF($3, '')::uuid, NULLIF($3, '')::uuid)
       ON CONFLICT (company_id) WHERE unit_uuid IS NULL
       DO UPDATE SET schedule = EXCLUDED.schedule, updated_by = EXCLUDED.updated_by, updated_at = NOW()
       RETURNING schedule, updated_at`,
      [companyId, JSON.stringify(schedule), userId],
    );
    return {
      message: 'Jadwal kerja company berhasil disimpan.',
      data: result.rows[0],
    };
  }

  async saveUnit(
    companyId: string,
    userId: string,
    unitUuid: string,
    body: unknown,
  ) {
    const unit = await this.pool.query<{ unit_uuid: string }>(
      `SELECT unit_uuid FROM companies.company_units WHERE unit_uuid = $1::uuid AND company_id = $2::uuid LIMIT 1`,
      [unitUuid, companyId],
    );
    if (!unit.rows.length)
      throw new NotFoundException(
        'Unit usaha tidak ditemukan pada company ini.',
      );

    const payload = isRecord(body) ? body : {};
    if (payload.inherits_company === true) {
      await this.pool.query(
        `DELETE FROM companies.company_work_schedules WHERE company_id = $1::uuid AND unit_uuid = $2::uuid`,
        [companyId, unitUuid],
      );
      return { message: 'Unit sekarang mengikuti jadwal kerja company.' };
    }

    const schedule = normalizeSchedule(payload.schedule);
    const result = await this.pool.query<{
      schedule: WorkSchedule;
      updated_at: string;
    }>(
      `INSERT INTO companies.company_work_schedules (company_id, unit_uuid, schedule, created_by, updated_by)
       VALUES ($1::uuid, $2::uuid, $3::jsonb, NULLIF($4, '')::uuid, NULLIF($4, '')::uuid)
       ON CONFLICT (company_id, unit_uuid) WHERE unit_uuid IS NOT NULL
       DO UPDATE SET schedule = EXCLUDED.schedule, updated_by = EXCLUDED.updated_by, updated_at = NOW()
       RETURNING schedule, updated_at`,
      [companyId, unitUuid, JSON.stringify(schedule), userId],
    );
    return {
      message: 'Jadwal kerja unit berhasil disimpan.',
      data: result.rows[0],
    };
  }
}
