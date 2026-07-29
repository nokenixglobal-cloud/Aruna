//=====================================================================================
// D:\aruna\apps\api\src\company\company-documents\system-documents\system.documents.service.ts
//=====================================================================================

import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class SystemDocumentsService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  /* =====================================================
     🔑 HELPER — AMBIL TEMPLATE AKTIF (ADMIN)
     SOURCE: documents.system_document_templates
  ===================================================== */
  private async getTemplateDocuments(jenisList: string[]) {
    const result = await this.dataSource.query(
      `
      SELECT
        jenis_dokumen,
        file_path
      FROM documents.system_document_templates
      WHERE
        is_active = true
        AND jenis_dokumen = ANY($1)
      `,
      [jenisList],
    );

    return result;
  }

  /* =====================================================
     ✨ HELPER — PASTIKAN TEMPLATE "LAINNYA" ADA
     (AUTO CREATE, SYSTEM ONLY)
  ===================================================== */
  private async ensureTemplateLainnya() {
    const check = await this.dataSource.query(
      `
      SELECT id
      FROM documents.system_document_templates
      WHERE
        jenis_dokumen = 'lainnya'
        AND is_active = true
      LIMIT 1
      `,
    );

    if (check.length > 0) return;

    await this.dataSource.query(
      `
      INSERT INTO documents.system_document_templates
        (name, jenis_dokumen, file_path, is_active)
      VALUES
        ('Template Lainnya (System)', 'lainnya', '', true)
      `,
    );
  }

  /* =====================================================
    🔥 ENSURE COMPANY DOCUMENTS (AUTO GENERATE)
  ===================================================== */
  private async ensureCompanyDocuments(companyId: number) {
    if (!companyId || companyId <= 0) return;

    await this.ensureTemplateLainnya();

    const existing = await this.dataSource.query(
      `
      SELECT jenis_dokumen
      FROM documents.company_documents
      WHERE company_id = $1
      `,
      [companyId],
    );

    const existingJenis = existing.map((r) => r.jenis_dokumen);

    const requiredJenis = [
      "surat_resmi",
      "kontrak",
      "laporan",
      "lainnya",
    ];

    const missingJenis = requiredJenis.filter(
      (j) => !existingJenis.includes(j),
    );

    if (missingJenis.length === 0) return;

    const templates = await this.getTemplateDocuments(missingJenis);

    for (const tpl of templates) {
      await this.dataSource.query(
        `
        INSERT INTO documents.company_documents
          (company_id, jenis_dokumen, file_url, status)
        VALUES
          ($1, $2, $3, 'system')
        `,
        [companyId, tpl.jenis_dokumen, tpl.file_path],
      );
    }
  }

  /* =====================================================
     🔥 ENSURE UNIT DOCUMENTS (AUTO GENERATE)
  ===================================================== */
  private async ensureUnitDocuments(unitId: number) {
    await this.ensureTemplateLainnya();

    const existing = await this.dataSource.query(
      `
      SELECT jenis_dokumen
      FROM companies.unit_documents
      WHERE unit_id = $1
      `,
      [unitId],
    );

    const existingJenis = existing.map((r) => r.jenis_dokumen);

    const requiredJenis = [
      "invoice",
      "faktur",
      "kwitansi",
      "laporan",
      "lainnya",
    ];

    const missingJenis = requiredJenis.filter(
      (j) => !existingJenis.includes(j),
    );

    if (missingJenis.length === 0) return;

    const templates = await this.getTemplateDocuments(missingJenis);

    for (const tpl of templates) {
      await this.dataSource.query(
        `
        INSERT INTO companies.unit_documents
          (unit_id, jenis_dokumen, file_url, status)
        VALUES
          ($1, $2, $3, 'system')
        `,
        [unitId, tpl.jenis_dokumen, tpl.file_path],
      );
    }
  }

  /* =====================================================
     GET COMPANY DOCUMENT FILE
  ===================================================== */
  async getCompanyDocumentFile(id: number) {
    const result = await this.dataSource.query(
      `
      SELECT file_url
      FROM documents.company_documents
      WHERE id = $1
      `,
      [id],
    );

    return result[0];
  }

  /* =====================================================
     GET UNIT DOCUMENT FILE
  ===================================================== */
  async getUnitDocumentFile(id: number) {
    const result = await this.dataSource.query(
      `
      SELECT file_url
      FROM companies.unit_documents
      WHERE id = $1
      `,
      [id],
    );

    return result[0];
  }

  /* =====================================================
    COMPANY DOCUMENT
  ===================================================== */
  async saveCompanyDocument(data: {
    company_id: number;   // ⬅️ DIUBAH dari string
    jenis_dokumen: string;
    file_url: string;
  }) {
    await this.dataSource.query(
      `
      DELETE FROM documents.company_documents
      WHERE
        company_id = $1
        AND jenis_dokumen = $2
      `,
      [data.company_id, data.jenis_dokumen],
    );

    const result = await this.dataSource.query(
      `
      INSERT INTO documents.company_documents
        (company_id, jenis_dokumen, file_url, status)
      VALUES
        ($1, $2, $3, 'custom')
      RETURNING id
      `,
      [data.company_id, data.jenis_dokumen, data.file_url],
    );

    return result[0];
  }

  async listCompanyDocuments(companyId: number) {
    await this.ensureCompanyDocuments(companyId);

    const result = await this.dataSource.query(
      `
      SELECT
        cd.id,
        cd.jenis_dokumen,
        cd.nomor,
        cd.status,
        cd.file_url,
        COALESCE(cd.file_url, sdt.file_path) AS file_path,
        cd.created_at
      FROM documents.company_documents cd
      LEFT JOIN documents.system_document_templates sdt
        ON sdt.jenis_dokumen = cd.jenis_dokumen
        AND sdt.is_active = true
      WHERE cd.company_id = $1
      ORDER BY cd.jenis_dokumen, cd.created_at DESC
      `,
      [companyId],
    );

    return result;
  }

  /* =====================================================
     UNIT DOCUMENT
  ===================================================== */
  async saveUnitDocument(data: {
    unit_id: number;
    jenis_dokumen: string;
    file_url: string;
  }) {
    await this.dataSource.query(
      `
      DELETE FROM companies.unit_documents
      WHERE
        unit_id = $1
        AND jenis_dokumen = $2
      `,
      [data.unit_id, data.jenis_dokumen],
    );

    const result = await this.dataSource.query(
      `
      INSERT INTO companies.unit_documents
        (unit_id, jenis_dokumen, file_url, status)
      VALUES
        ($1, $2, $3, 'custom')
      RETURNING id
      `,
      [data.unit_id, data.jenis_dokumen, data.file_url],
    );

    return result[0];
  }

  async listUnitDocuments(unitId: number) {
    await this.ensureUnitDocuments(unitId);

    const result = await this.dataSource.query(
      `
      SELECT
        id,
        jenis_dokumen,
        nomor,
        status,
        file_url,
        created_at
      FROM companies.unit_documents
      WHERE unit_id = $1
      ORDER BY jenis_dokumen, created_at DESC
      `,
      [unitId],
    );

    return result;
  }
}
