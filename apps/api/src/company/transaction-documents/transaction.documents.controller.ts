//========================================================================================
// D:\aruna\apps\api\src\modules\transaction-documents\transaction-documents.controller.ts
//========================================================================================

import {
  Controller,
  Post,
  Param,
  UploadedFile,
  UseInterceptors,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { TransactionDocumentsService } from './transaction.documents.service';

@Controller('transactions')
export class TransactionDocumentsController {
  constructor(
    private readonly service: TransactionDocumentsService,
  ) {}

  // ============================================================================
  // UPLOAD PDF DOKUMEN TRANSAKSI
  // ============================================================================
  @Post(':id/upload-pdf')
  @UseInterceptors(FileInterceptor('file'))
  async uploadPdf(
    @Param('id') transactionId: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
  ) {
    // --------------------------------------------------------------------------
    // VALIDASI DASAR (ANTI CRASH & DATA KOTOR)
    // --------------------------------------------------------------------------
    if (!transactionId || isNaN(Number(transactionId))) {
      throw new BadRequestException('Transaction ID tidak valid');
    }

    if (!file) {
      throw new BadRequestException('File PDF wajib diupload');
    }

    if (!req.user) {
      throw new BadRequestException('User context tidak ditemukan');
    }

    const user = req.user;

    // --------------------------------------------------------------------------
    // NORMALISASI CONTEXT USER
    // (tidak mengubah kontrak service)
    // --------------------------------------------------------------------------
    const tenantId =
      user.tenant_id ??
      user.tenant?.id ??
      null;

    const unitUsahaId =
      user.unit_usaha_id ??
      user.active_unit_id ??
      null;

    // tenant WAJIB untuk dokumen transaksi
    if (!tenantId) {
      throw new BadRequestException(
        'Tenant tidak ditemukan pada user context'
      );
    }

    // --------------------------------------------------------------------------
    // DELEGATE KE SERVICE (KONTRAK ASLI DIJAGA)
    // --------------------------------------------------------------------------
    return this.service.savePdfFile({
      transaction_id: Number(transactionId),
      tenant_id: tenantId,
      unit_usaha_id: unitUsahaId,
      created_by: user.id,
      file,
      appUrl: process.env.NEXT_PUBLIC_FILE_URL!,
    });
  }
}
