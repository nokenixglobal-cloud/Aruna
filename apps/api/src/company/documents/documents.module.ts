//===================================================
// apps\api\src\company\documents\documents.module.ts
//===================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { FormatDocument } from "./format-documents/entities/format-document.entity";
import { TemplateDocument } from "../../master/template-documents/entities/template.entity";

import { FormatDocumentsModule } from "./format-documents/format-documents.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FormatDocument,
      TemplateDocument,
    ]),

    FormatDocumentsModule,
  ],
  exports: [
    FormatDocumentsModule,
  ],
})
export class DocumentsModule {}