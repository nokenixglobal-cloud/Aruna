//====================================================================================
// D:\aruna\apps\api\src\modules\transaction-documents\transaction-documents.module.ts
//====================================================================================

import { Module } from '@nestjs/common';
import { TransactionDocumentsController } from './transaction.documents.controller';
import { TransactionDocumentsService } from './transaction.documents.service';

@Module({
  controllers: [TransactionDocumentsController],
  providers: [TransactionDocumentsService],
  exports: [TransactionDocumentsService],
})
export class TransactionDocumentsModule {}
