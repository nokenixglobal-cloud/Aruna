//===========================================================================
// apps/api/src/upload/supplier-documents/supplier-documents-upload.module.ts
//===========================================================================

import { Module } from "@nestjs/common";

import {
  SupplierDocumentsUploadController,
} from "./supplier-documents-upload.controller";

import {
  SupplierDocumentsUploadService,
} from "./supplier-documents-upload.service";

@Module({
  controllers: [
    SupplierDocumentsUploadController,
  ],

  providers: [
    SupplierDocumentsUploadService,
  ],

  exports: [
    SupplierDocumentsUploadService,
  ],
})
export class SupplierDocumentsUploadModule {}