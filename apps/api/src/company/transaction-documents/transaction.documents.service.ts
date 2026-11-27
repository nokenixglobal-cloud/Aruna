//============================================================================
// apps/api/src/company/transaction-documents/transaction.documents.service.ts
//============================================================================

import {
  Injectable,
  BadRequestException,
  Inject,
} from '@nestjs/common';

import { Pool } from 'pg';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { S3ObjectStorageService } from '../../upload/s3-object-storage.service';

@Injectable()
export class TransactionDocumentsService {
  constructor(
    @Inject('PG_POOL')
    private readonly db: Pool,
    private readonly s3Storage: S3ObjectStorageService,
  ) {}

  // =========================================================================
  // SIMPAN FILE PDF TRANSAKSI
  // =========================================================================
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

    // -----------------------------------------------------------------------
    // VALIDASI DASAR
    // -----------------------------------------------------------------------
    if (!transaction_id || isNaN(Number(transaction_id))) {
      throw new BadRequestException(
        'Transaction ID tidak valid',
      );
    }

    if (!tenant_id) {
      throw new BadRequestException(
        'Tenant ID wajib',
      );
    }

    if (!file || !file.buffer) {
      throw new BadRequestException(
        'File tidak valid',
      );
    }

    const extension = path.extname(file.originalname).toLowerCase();
    if (extension !== '.pdf' || file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Dokumen transaksi harus berupa PDF.');
    }
    const filename = `${randomUUID()}.pdf`;
    const key = `transaction-documents/${filename}`;
    await this.s3Storage.put(key, file.buffer, file.mimetype);
    const fileBaseUrl = String(appUrl ?? '').replace(/\/+$/, '');
    const fileUrl = `${fileBaseUrl}/uploads/${key}`;

    // -----------------------------------------------------------------------
    // SIMPAN METADATA
    // -----------------------------------------------------------------------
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
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7,
        $8,
        NOW()
      )
      `,
      [
        Number(transaction_id),
        tenant_id,
        unit_usaha_id ?? null,
        file.originalname,
        fileUrl,
        file.mimetype,
        file.size,
        created_by,
      ],
    );

    // -----------------------------------------------------------------------
    // RESPONSE
    // -----------------------------------------------------------------------
    return {
      fileUrl,
    };
  }
}
