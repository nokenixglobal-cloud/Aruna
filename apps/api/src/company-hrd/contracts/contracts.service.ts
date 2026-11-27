import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { S3ObjectStorageService } from '../../upload/s3-object-storage.service';

type QueryResult<T> = { rows: T[] };
type PgPool = {
  query<T>(sql: string, values?: unknown[]): Promise<QueryResult<T>>;
};
type ContractStatus = 'draft' | 'active' | 'terminated';
type ContractType = 'pkwt' | 'pkwtt' | 'freelance' | 'internship' | 'daily' | 'other';
type ContractDocumentType = 'contract' | 'addendum' | 'renewal' | 'termination' | 'other';
type ContractNumberMode = 'auto' | 'custom';
type StoredFile = Express.Multer.File | undefined;
type ExistingContract = {
  id: string;
  manpower_id: string | null;
  employee_name: string;
  jabatan_name: string | null;
  placement_name: string | null;
  file_path: string | null;
  file_name: string | null;
  file_mime: string | null;
  file_size: number | null;
  status: ContractStatus;
  contract_number: string | null;
};
type ManpowerContractSnapshot = {
  nik: string | null;
  npwp: string | null;
  email: string | null;
  no_hp: string | null;
  tempat_lahir: string | null;
  tanggal_lahir: string | null;
  alamat: string | null;
  pendidikan: string | null;
};

const CONTRACT_TYPES = new Set<ContractType>([
  'pkwt', 'pkwtt', 'freelance', 'internship', 'daily', 'other',
]);
const CONTRACT_STATUSES = new Set<ContractStatus>([
  'draft', 'active', 'terminated',
]);
const DOCUMENT_TYPES = new Set<ContractDocumentType>([
  'contract', 'renewal',
]);
const CONTRACT_NUMBER_CODES: Record<ContractType, string> = {
  pkwt: 'PKWT',
  pkwtt: 'PKWTT',
  freelance: 'FRL',
  internship: 'MGG',
  daily: 'HRN',
  other: 'LNN',
};
const COMPANY_LEGAL_PREFIXES = new Set([
  'pt', 'cv', 'ud', 'pd', 'tbk', 'persero', 'koperasi', 'yayasan', 'perum',
]);

function companyInitials(companyName: string) {
  const words = companyName
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('id-ID')
    .match(/[a-z0-9]+/g) ?? [];
  const meaningfulWords = words.filter((word) => !COMPANY_LEGAL_PREFIXES.has(word));
  const nameWords = meaningfulWords.length ? meaningfulWords : words;
  const initials = nameWords.length === 1
    ? nameWords[0].slice(0, 3)
    : nameWords.map((word) => word[0]).join('').slice(0, 10);
  return initials.toLocaleUpperCase('id-ID') || 'COMPANY';
}

function formatContractNumber(sequence: number, contractType: ContractType, initials: string, year: number) {
  return `${String(sequence).padStart(3, '0')}/${CONTRACT_NUMBER_CODES[contractType]}/${initials}/${year}`;
}

function isUniqueViolation(error: unknown) {
  return Boolean(error && typeof error === 'object' && 'code' in error && error.code === '23505');
}

function isUndefinedTable(error: unknown) {
  return Boolean(error && typeof error === 'object' && 'code' in error && error.code === '42P01');
}

function cleanText(value: unknown, maxLength: number, label: string, required = false) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (required && !text) throw new BadRequestException(`${label} wajib diisi.`);
  if (text.length > maxLength) throw new BadRequestException(`${label} maksimal ${maxLength} karakter.`);
  return text || null;
}

function validDate(value: unknown, label: string, required = false) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) {
    if (required) throw new BadRequestException(`${label} wajib diisi.`);
    return null;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    throw new BadRequestException(`${label} harus menggunakan format tanggal yang valid.`);
  }
  const date = new Date(`${text}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
    throw new BadRequestException(`${label} tidak valid.`);
  }
  return text;
}

function normalizedInput(body: Record<string, unknown>) {
  const manpowerId = cleanText(body.manpower_id, 64, 'Karyawan', true)!;
  const title = cleanText(body.title, 150, 'Nama kontrak', true)!;
  const contractType = cleanText(body.contract_type, 24, 'Jenis kontrak', true) as ContractType;
  if (!CONTRACT_TYPES.has(contractType)) throw new BadRequestException('Jenis kontrak tidak valid.');
  const status = (cleanText(body.status, 20, 'Status') ?? 'draft') as ContractStatus;
  if (!CONTRACT_STATUSES.has(status)) throw new BadRequestException('Status kontrak tidak valid.');
  const startDate = validDate(body.start_date, 'Tanggal mulai', true)!;
  const endDate = validDate(body.end_date, 'Tanggal berakhir');
  const terminationDate = validDate(body.termination_date, 'Tanggal pengakhiran');
  const terminationNote = cleanText(body.termination_note, 2000, 'Alasan pengakhiran', status === 'terminated');
  const notes = cleanText(body.notes, 4000, 'Catatan');
  const documentType = (cleanText(body.document_type, 24, 'Jenis dokumen') ?? 'contract') as ContractDocumentType;
  if (!DOCUMENT_TYPES.has(documentType)) throw new BadRequestException('Jenis dokumen tidak valid.');
  if (endDate && endDate < startDate) {
    throw new BadRequestException('Tanggal berakhir tidak boleh sebelum tanggal mulai.');
  }
  if (terminationDate && terminationDate < startDate) {
    throw new BadRequestException('Tanggal pengakhiran tidak boleh sebelum tanggal mulai kontrak.');
  }
  if (status === 'terminated' && !terminationDate) {
    throw new BadRequestException('Tanggal pengakhiran wajib diisi untuk kontrak yang dihentikan.');
  }
  const providedContractNumber = cleanText(body.contract_number, 100, 'Nomor kontrak');
  const contractNumberMode: ContractNumberMode = body.contract_number_mode === 'auto'
    ? 'auto'
    : body.contract_number_mode === 'custom' || providedContractNumber
      ? 'custom'
      : 'auto';
  const contractNumber = contractNumberMode === 'custom'
    ? cleanText(body.contract_number, 100, 'Nomor kontrak', true)
    : providedContractNumber;
  return {
    manpowerId,
    title,
    contractType,
    status,
    startDate,
    endDate,
    signedAt: startDate,
    terminationDate: status === 'terminated' ? terminationDate : null,
    terminationNote: status === 'terminated' ? terminationNote : null,
    contractNumber,
    contractNumberMode,
    notes,
    documentType,
  };
}

const LIST_SELECT = `
  SELECT c.id, c.manpower_id, c.employee_name, c.jabatan_name, c.placement_name,
         c.contract_number, c.title, c.contract_type, c.status,
         c.document_type, c.manpower_snapshot,
         c.jabatan_tugas_snapshot, c.jabatan_tanggung_jawab_snapshot,
         CASE
           WHEN c.status = 'terminated' THEN 'terminated'
           WHEN c.status = 'draft' THEN 'draft'
           WHEN c.start_date > CURRENT_DATE THEN 'scheduled'
           WHEN c.end_date IS NOT NULL AND c.end_date < CURRENT_DATE THEN 'expired'
           ELSE 'active'
         END AS display_status,
         c.start_date, c.end_date, c.signed_at, c.termination_date,
         c.termination_note, c.file_name, c.file_mime, c.file_size,
         (c.status = 'active' AND c.start_date <= CURRENT_DATE
           AND c.end_date BETWEEN CURRENT_DATE AND CURRENT_DATE + 30) AS expiring_soon,
         (c.file_path IS NOT NULL) AS has_document, c.notes,
         COALESCE((
           SELECT json_agg(json_build_object(
             'id', d.id,
             'document_type', d.document_type,
             'file_name', d.file_name,
             'file_size', d.file_size,
             'created_at', d.created_at
           ) ORDER BY d.created_at DESC)
           FROM companies.company_manpower_contract_documents d
           WHERE d.company_id = c.company_id AND d.contract_id = c.id
         ), '[]'::json) AS documents,
         c.created_at, c.updated_at
  FROM companies.company_manpower_contracts c
`;

@Injectable()
export class ContractsService {
  constructor(
    @Inject('PG_POOL') private readonly pool: PgPool,
    private readonly s3Storage: S3ObjectStorageService,
  ) {}

  private async getCompanyInitials(companyId: string) {
    const result = await this.pool.query<{ company_name: string | null }>(
      `SELECT company_name FROM companies.company WHERE id = $1::uuid LIMIT 1`,
      [companyId],
    );
    const name = result.rows[0]?.company_name?.trim();
    if (!name) throw new NotFoundException('Nama Company aktif tidak ditemukan untuk membuat nomor kontrak.');
    return companyInitials(name);
  }

  private async getExistingNumberSequence(companyId: string, contractType: ContractType, initials: string, year: number) {
    const pattern = `^([0-9]+)/${CONTRACT_NUMBER_CODES[contractType]}/${initials}/${year}$`;
    const result = await this.pool.query<{ max_number: number | string | null }>(
      `SELECT COALESCE(MAX(NULLIF(SUBSTRING(contract_number FROM $2), '')::bigint), 0) AS max_number
       FROM companies.company_manpower_contracts
       WHERE company_id = $1::uuid`,
      [companyId, pattern],
    );
    return Number(result.rows[0]?.max_number ?? 0);
  }

  async previewNumber(companyId: string, contractTypeValue: unknown, yearValue: unknown) {
    const contractType = String(contractTypeValue ?? '') as ContractType;
    if (!CONTRACT_TYPES.has(contractType)) throw new BadRequestException('Jenis kontrak tidak valid.');
    const yearText = String(yearValue ?? new Date().getFullYear());
    if (!/^\d{4}$/.test(yearText)) throw new BadRequestException('Tahun nomor kontrak tidak valid.');
    const year = Number(yearText);
    const initials = await this.getCompanyInitials(companyId);
    const existingSequence = await this.getExistingNumberSequence(companyId, contractType, initials, year);
    let storedSequence = 0;
    try {
      const sequenceResult = await this.pool.query<{ last_number: number }>(
        `SELECT last_number FROM companies.company_contract_number_sequences
         WHERE company_id = $1::uuid AND contract_year = $2 AND contract_type = $3 LIMIT 1`,
        [companyId, year, contractType],
      );
      storedSequence = Number(sequenceResult.rows[0]?.last_number ?? 0);
    } catch (error) {
      if (!isUndefinedTable(error)) throw error;
    }
    const nextSequence = Math.max(existingSequence, storedSequence) + 1;
    return { data: { contract_number: formatContractNumber(nextSequence, contractType, initials, year) } };
  }

  private async allocateContractNumber(companyId: string, contractType: ContractType, year: number, fallbackOffset = 0) {
    const initials = await this.getCompanyInitials(companyId);
    try {
      const sequenceResult = await this.pool.query<{ last_number: number }>(
        `INSERT INTO companies.company_contract_number_sequences AS seq
           (company_id, contract_year, contract_type, last_number)
         VALUES ($1::uuid, $2, $3, 1)
         ON CONFLICT (company_id, contract_year, contract_type)
         DO UPDATE SET last_number = seq.last_number + 1,
                       updated_at = NOW()
         RETURNING last_number`,
        [companyId, year, contractType],
      );
      return formatContractNumber(Number(sequenceResult.rows[0].last_number), contractType, initials, year);
    } catch (error) {
      if (!isUndefinedTable(error)) throw error;
      const existing = await this.getExistingNumberSequence(companyId, contractType, initials, year);
      return formatContractNumber(existing + fallbackOffset + 1, contractType, initials, year);
    }
  }

  private async allocateUnusedContractNumber(companyId: string, contractType: ContractType, year: number) {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const candidate = await this.allocateContractNumber(companyId, contractType, year, attempt);
      const existing = await this.pool.query<{ id: string }>(
        `SELECT id FROM companies.company_manpower_contracts
         WHERE company_id = $1::uuid AND LOWER(contract_number) = LOWER($2) LIMIT 1`,
        [companyId, candidate],
      );
      if (!existing.rows.length) return candidate;
    }
    throw new BadRequestException('Nomor otomatis belum dapat dibuat. Coba simpan kembali.');
  }

  private async assertNumberAvailable(companyId: string, contractNumber: string, excludeId?: string) {
    const result = await this.pool.query<{ id: string }>(
      `SELECT id FROM companies.company_manpower_contracts
       WHERE company_id = $1::uuid AND LOWER(contract_number) = LOWER($2)
         AND ($3::uuid IS NULL OR id <> $3::uuid)
       LIMIT 1`,
      [companyId, contractNumber, excludeId ?? null],
    );
    if (result.rows.length) throw new BadRequestException('Nomor kontrak sudah digunakan di Company ini.');
  }

  async employees(companyId: string) {
    const result = await this.pool.query(
      `SELECT m.id, m.nama AS employee_name, m.email, m.jabatan_id, m.employment_status,
              j.name AS jabatan_name, m.unit_usaha_id,
              COALESCE((
                SELECT json_agg(json_build_object(
                  'id', d.id,
                  'filename', d.filename,
                  'mime', d.mime,
                  'size', d.size,
                  'created_at', d.created_at
                ) ORDER BY d.created_at DESC)
                FROM companies.company_manpower_documents d
                WHERE d.company_id = m.company_id AND d.manpower_id = m.id
              ), '[]'::json) AS supporting_documents,
              CASE
                WHEN m.penempatan_type = 'company' OR m.unit_usaha_id IS NULL THEN COALESCE(c.company_name, 'Kantor Pusat')
                ELSE COALESCE(u.unit_name, 'Unit tidak ditemukan')
              END AS placement_name
       FROM companies.company_manpower m
       LEFT JOIN companies.company_jabatan j ON j.id = m.jabatan_id AND j.company_id = m.company_id
       LEFT JOIN companies.company_units u ON u.unit_uuid = m.unit_usaha_id AND u.company_id = m.company_id
       LEFT JOIN companies.company c ON c.id = m.company_id
       WHERE m.company_id = $1::uuid AND m.status = 'approved'
       ORDER BY m.nama ASC`,
      [companyId],
    );
    return { data: result.rows };
  }

  async list(companyId: string, search = '') {
    const result = await this.pool.query(
      `${LIST_SELECT}
       WHERE c.company_id = $1::uuid
         AND ($2::text = '' OR c.employee_name ILIKE '%' || $2 || '%'
           OR c.title ILIKE '%' || $2 || '%' OR COALESCE(c.contract_number, '') ILIKE '%' || $2 || '%')
       ORDER BY c.start_date DESC, c.created_at DESC`,
      [companyId, search.trim().slice(0, 100)],
    );
    const rows = result.rows as Array<{ display_status: string; expiring_soon: boolean }>;
    const summary = {
      total: rows.length,
      active: rows.filter((row) => row.display_status === 'active').length,
      expiring: rows.filter((row) => row.expiring_soon).length,
      expired: rows.filter((row) => row.display_status === 'expired').length,
      drafts: rows.filter((row) => row.display_status === 'draft').length,
    };
    return { data: result.rows, summary };
  }

  async detail(companyId: string, id: string) {
    const result = await this.pool.query(
      `${LIST_SELECT} WHERE c.company_id = $1::uuid AND c.id = $2::uuid LIMIT 1`,
      [companyId, id],
    );
    if (!result.rows.length) throw new NotFoundException('Kontrak tidak ditemukan.');
    return { data: result.rows[0] };
  }

  private async employeeSnapshot(companyId: string, manpowerId: string, requireActive: boolean) {
    const result = await this.pool.query<{
      id: string;
      employee_name: string;
      jabatan_name: string | null;
      placement_name: string;
      manpower_snapshot: ManpowerContractSnapshot;
      jabatan_tugas_snapshot: string[];
      jabatan_tanggung_jawab_snapshot: string[];
    }>(
      `SELECT m.id, m.nama AS employee_name, j.name AS jabatan_name,
              json_build_object(
                'nik', m.nik, 'npwp', m.npwp, 'email', m.email, 'no_hp', m.no_hp,
                'tempat_lahir', m.tempat_lahir, 'tanggal_lahir', m.tanggal_lahir,
                'alamat', m.alamat, 'pendidikan', m.pendidikan
              ) AS manpower_snapshot,
              COALESCE((SELECT json_agg(jt.description ORDER BY jt.sort_order, jt.created_at)
                        FROM companies.company_jabatan_tugas jt WHERE jt.jabatan_id = j.id), '[]'::json) AS jabatan_tugas_snapshot,
              COALESCE((SELECT json_agg(jt.description ORDER BY jt.sort_order, jt.created_at)
                        FROM companies.company_jabatan_tanggung_jawab jt WHERE jt.jabatan_id = j.id), '[]'::json) AS jabatan_tanggung_jawab_snapshot,
              CASE
                WHEN m.penempatan_type = 'company' OR m.unit_usaha_id IS NULL THEN COALESCE(c.company_name, 'Kantor Pusat')
                ELSE COALESCE(u.unit_name, 'Unit tidak ditemukan')
              END AS placement_name
       FROM companies.company_manpower m
       LEFT JOIN companies.company_jabatan j ON j.id = m.jabatan_id AND j.company_id = m.company_id
       LEFT JOIN companies.company_units u ON u.unit_uuid = m.unit_usaha_id AND u.company_id = m.company_id
       LEFT JOIN companies.company c ON c.id = m.company_id
       WHERE m.id = $1::uuid AND m.company_id = $2::uuid AND m.status = 'approved'
         AND ($3::boolean = FALSE OR m.employment_status = 'active')
       LIMIT 1`,
      [manpowerId, companyId, requireActive],
    );
    if (!result.rows.length) throw new NotFoundException('Karyawan aktif yang disetujui tidak ditemukan di Company ini.');
    return result.rows[0];
  }

  async create(companyId: string, userId: string, body: Record<string, unknown>, file?: StoredFile) {
    const input = normalizedInput(body);
    const employee = await this.employeeSnapshot(companyId, input.manpowerId, true);
    if (input.status === 'active' && !file) {
      throw new BadRequestException('Lampirkan kontrak PDF sebelum mengaktifkan kontrak.');
    }
    if (file && !['contract', 'renewal'].includes(input.documentType)) {
      throw new BadRequestException('Jenis dokumen hanya Kontrak Baru atau Kontrak Perpanjangan.');
    }
    let savedFilePath: string | null = null;
    try {
      if (file) savedFilePath = file.path;
      const numberYear = Number(input.startDate.slice(0, 4));
      const contractNumber = input.contractNumberMode === 'custom'
        ? input.contractNumber!
        : await this.allocateUnusedContractNumber(companyId, input.contractType, numberYear);
      await this.assertNumberAvailable(companyId, contractNumber);
      const result = await this.pool.query<{ id: string }>(
        `WITH created AS (
         INSERT INTO companies.company_manpower_contracts
          (company_id, manpower_id, employee_name, jabatan_name, placement_name,
           contract_number, title, contract_type, document_type, status, start_date, end_date, signed_at,
           termination_date, termination_note, file_path, file_name, file_mime, file_size,
           notes, manpower_snapshot, jabatan_tugas_snapshot, jabatan_tanggung_jawab_snapshot, created_by, updated_by)
         VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7, $8, $9, $10, $11::date, $12::date, $13::date,
           $14::date, $15, $16, $17, $18, $19, $20, $21::jsonb, $22::jsonb, $23::jsonb,
           NULLIF($24, '')::uuid, NULLIF($24, '')::uuid)
         RETURNING id
       ), uploaded AS (
         INSERT INTO companies.company_manpower_contract_documents
           (company_id, contract_id, document_type, file_path, file_name, file_mime, file_size, uploaded_by)
         SELECT $1::uuid, created.id, $9, $16, $17, $18, $19, NULLIF($24, '')::uuid
         FROM created WHERE $16::text IS NOT NULL
         RETURNING contract_id
       )
       SELECT created.id FROM created LEFT JOIN uploaded ON uploaded.contract_id = created.id`,
        [
          companyId, employee.id, employee.employee_name, employee.jabatan_name, employee.placement_name,
          contractNumber, input.title, input.contractType, input.documentType, input.status, input.startDate, input.endDate,
          input.signedAt, input.terminationDate, input.terminationNote, savedFilePath,
          file?.originalname.slice(0, 255) ?? null, file?.mimetype ?? null, file?.size ?? null,
          input.notes, JSON.stringify(employee.manpower_snapshot), JSON.stringify(employee.jabatan_tugas_snapshot),
          JSON.stringify(employee.jabatan_tanggung_jawab_snapshot), userId,
        ],
      );
      return { message: 'Data kontrak berhasil disimpan.', data: { id: result.rows[0].id, contract_number: contractNumber } };
    } catch (error) {
      if (file?.path?.startsWith(`company-contracts/${companyId}/`)) await this.s3Storage.delete(file.path).catch(() => undefined);
      if (isUniqueViolation(error)) throw new BadRequestException('Nomor kontrak sudah digunakan. Silakan gunakan nomor lain.');
      throw error;
    }
  }

  async update(companyId: string, userId: string, id: string, body: Record<string, unknown>, file?: StoredFile) {
    const input = normalizedInput(body);
    const currentResult = await this.pool.query<ExistingContract>(
      `SELECT id, manpower_id, employee_name, jabatan_name, placement_name, file_path, file_name, file_mime, file_size, status, contract_number
       FROM companies.company_manpower_contracts WHERE company_id = $1::uuid AND id = $2::uuid LIMIT 1`,
      [companyId, id],
    );
    const current = currentResult.rows[0];
    if (!current) throw new NotFoundException('Kontrak tidak ditemukan.');
    if (!current.manpower_id || current.manpower_id !== input.manpowerId) {
      throw new BadRequestException('Karyawan pada kontrak yang sudah dibuat tidak dapat diganti.');
    }
    const employee = await this.employeeSnapshot(companyId, input.manpowerId, false);
    const numberYear = Number(input.startDate.slice(0, 4));
    const contractNumber = input.contractNumberMode === 'custom'
      ? input.contractNumber!
      : await this.allocateUnusedContractNumber(companyId, input.contractType, numberYear);
    await this.assertNumberAvailable(companyId, contractNumber, id);
    const uploadedFilePath = file ? file.path : null;
    const isPrimaryDocument = ['contract', 'renewal'].includes(input.documentType);
    const nextFilePath = uploadedFilePath && isPrimaryDocument ? uploadedFilePath : current.file_path;
    if (input.status === 'active' && !nextFilePath) {
      throw new BadRequestException('Lampirkan kontrak PDF sebelum mengaktifkan kontrak.');
    }
    try {
      await this.pool.query(
        `WITH updated AS (
         UPDATE companies.company_manpower_contracts
         SET contract_number = $3, title = $4, contract_type = $5,
             document_type = $6::varchar, status = $7,
             start_date = $8::date, end_date = $9::date, signed_at = $10::date,
             termination_date = $11::date, termination_note = $12,
             file_path = CASE WHEN $13::text IS NOT NULL AND $6::varchar IN ('contract', 'renewal') THEN $13 ELSE file_path END,
             file_name = CASE WHEN $13::text IS NOT NULL AND $6::varchar IN ('contract', 'renewal') THEN $14 ELSE file_name END,
             file_mime = CASE WHEN $13::text IS NOT NULL AND $6::varchar IN ('contract', 'renewal') THEN $15 ELSE file_mime END,
             file_size = CASE WHEN $13::text IS NOT NULL AND $6::varchar IN ('contract', 'renewal') THEN $16 ELSE file_size END,
             notes = $17, manpower_snapshot = $18::jsonb, jabatan_tugas_snapshot = $19::jsonb,
             jabatan_tanggung_jawab_snapshot = $20::jsonb,
             updated_by = NULLIF($21, '')::uuid, updated_at = NOW()
         WHERE company_id = $1::uuid AND id = $2::uuid
         RETURNING id
       ), uploaded AS (
         INSERT INTO companies.company_manpower_contract_documents
           (company_id, contract_id, document_type, file_path, file_name, file_mime, file_size, uploaded_by)
         SELECT $1::uuid, updated.id, $6::varchar, $13, $14, $15, $16, NULLIF($21, '')::uuid
         FROM updated WHERE $13::text IS NOT NULL
         RETURNING contract_id
       )
       SELECT updated.id FROM updated LEFT JOIN uploaded ON uploaded.contract_id = updated.id`,
        [
          companyId, id, contractNumber, input.title, input.contractType, input.documentType, input.status,
          input.startDate, input.endDate, input.signedAt, input.terminationDate, input.terminationNote,
          uploadedFilePath, file?.originalname.slice(0, 255) ?? null,
          file?.mimetype ?? null, file?.size ?? null,
          input.notes, JSON.stringify(employee.manpower_snapshot), JSON.stringify(employee.jabatan_tugas_snapshot),
          JSON.stringify(employee.jabatan_tanggung_jawab_snapshot), userId,
        ],
      );
    } catch (error) {
      if (file?.path?.startsWith(`company-contracts/${companyId}/`)) await this.s3Storage.delete(file.path).catch(() => undefined);
      if (isUniqueViolation(error)) throw new BadRequestException('Nomor kontrak sudah digunakan. Silakan gunakan nomor lain.');
      throw error;
    }
    return { message: 'Data kontrak berhasil diperbarui.', data: { id, contract_number: contractNumber } };
  }

  async getDocument(companyId: string, id: string, documentId?: string) {
    const result = documentId
      ? await this.pool.query<{ file_path: string | null; file_name: string | null }>(
          `SELECT file_path, file_name FROM companies.company_manpower_contract_documents
           WHERE company_id = $1::uuid AND contract_id = $2::uuid AND id = $3::uuid LIMIT 1`,
          [companyId, id, documentId],
        )
      : await this.pool.query<{ file_path: string | null; file_name: string | null }>(
          `SELECT file_path, file_name FROM companies.company_manpower_contracts
           WHERE company_id = $1::uuid AND id = $2::uuid LIMIT 1`,
          [companyId, id],
        );
    const document = result.rows[0];
    if (!document?.file_path || !document.file_name) throw new NotFoundException('File kontrak tidak ditemukan.');
    const filePath = document.file_path;
    if (!filePath.startsWith(`company-contracts/${companyId}/`) || !/^company-contracts\/[0-9a-f-]+\/[0-9a-f-]+\.pdf$/i.test(filePath)) {
      throw new NotFoundException('File kontrak tidak tersedia.');
    }
    return { file_path: filePath, file_name: document.file_name };
  }
}
