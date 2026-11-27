//=======================================
// apps\api\src\company\company.module.ts
//=======================================

import { Module } from '@nestjs/common';

// ===== CORE DOMAIN =====
import { CompanyCoreModule } from './company-core/company.core.module';

// ===== SUB-DOMAINS =====
import { DocumentsModule } from './documents/documents.module';
import { TransactionDocumentsModule } from './transaction-documents/transaction.documents.module';

// ===== ACCOUNTING DOMAIN =====
import { AccountingModule } from './accounting/accounting.module';
import { CompanyOwnerModule } from './company-owner/company-owner.module';

import { ApprovalConfigModule } from "./approval-config/approval-config.module";

// ===== COMPANY LEGALITAS (MODULE) =====
import { CompanyLegalitasModule } from './company-legalitas/company-legalitas.module';
import { CompanyDocumentsModule } from './company-documents/company-documents.module';
import { CompanySupplierModule } from './company-supplier/company-supplier.module';
import { PurchaseOrderModule } from './purchase-order/purchase-order.module';

@Module({
  imports: [
    CompanyCoreModule,
    DocumentsModule,
    TransactionDocumentsModule,
    AccountingModule,
    ApprovalConfigModule,
    CompanyOwnerModule,
    CompanyLegalitasModule,
    CompanyDocumentsModule,
    CompanySupplierModule,
    PurchaseOrderModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    CompanyCoreModule,
    CompanyLegalitasModule, 
    CompanyDocumentsModule,
  ],
})
export class CompanyModule {}
