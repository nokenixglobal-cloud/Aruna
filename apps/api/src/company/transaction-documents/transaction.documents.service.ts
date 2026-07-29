//=====================================================================================
// D:\aruna\apps\api\src\modules\transaction-documents\transaction-documents.service.ts
//=====================================================================================

import { Injectable, BadRequestException } from '@nestjs/common';
import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class TransactionDocumentsService {
  private readonly db: Pool;

  constructor() {
    // konsisten dengan service lain di Aruna
    this.db = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  // ===========================================================================
  // SIMPAN FILE PDF TRANSAKSI
  // ===========================================================================
  async savePdfFile(params: {
    transaction_id: number;
    tenant_id: string | number;
    unit_usaha_id: number | null;
    created_by: string;
    file: Express.Multer.File;
    appUrl: string;
  }) {
    const {
      transaction_id,
      tenant_id,
      unit_usaha_id,
      created_by,
      file,
      appUrl,
    } = params;

    // -------------------------------------------------------------------------
    // VALIDASI DASAR (ANTI DATA KOTOR)
    // -------------------------------------------------------------------------
    if (!transaction_id || isNaN(Number(transaction_id))) {
      throw new BadRequestException('Transaction ID tidak valid');
    }

    if (!tenant_id) {
      throw new BadRequestException('Tenant ID wajib');
    }

    if (!file || !file.buffer) {
      throw new BadRequestException('File tidak valid');
    }

    // -------------------------------------------------------------------------
    // FOLDER PENYIMPANAN (STABIL)
    // -------------------------------------------------------------------------
    const folder = path.join(process.cwd(), 'public', 'invoices');
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }

    // -------------------------------------------------------------------------
    // NAMA FILE AMAN (ANTI TABRAKAN)
    // -------------------------------------------------------------------------
    const safeOriginalName = file.originalname.replace(/\s+/g, '_');
    const filename = `${Date.now()}-${safeOriginalName}`;
    const filepath = path.join(folder, filename);

    // -------------------------------------------------------------------------
    // TULIS FILE KE DISK
    // -------------------------------------------------------------------------
    await fs.promises.writeFile(filepath, file.buffer);

    const fileUrl = `${appUrl}/invoices/${filename}`;

    // -------------------------------------------------------------------------
    // SIMPAN METADATA KE DB (SCHEMA-AWARE)
    // -------------------------------------------------------------------------
    await this.db.query(
      `
      INSERT INTO public.transaction_documents (
        transaction_id,
        tenant_id,
        unit_usaha_id,
        file_name,
        file_url,
        mime_type,
        file_size,
        created_by,
        created_at
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
      `,
      [
        Number(transaction_id),
        Number(tenant_id),
        unit_usaha_id ?? null,
        file.originalname,
        fileUrl,
        file.mimetype,
        file.size,
        created_by,
      ]
    );

    // -------------------------------------------------------------------------
    // RESPONSE
    // -------------------------------------------------------------------------
    return { fileUrl };
  }
}
