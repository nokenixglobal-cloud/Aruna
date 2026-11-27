//===========================================================================
// apps\api\src\company\documents\format-documents\format-documents.module.ts
//===========================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FormatDocument } from "./entities/format-document.entity";
import { TemplateDocument } from "../../..//master/template-documents/entities/template.entity";
import { FormatDocumentsController } from "./format-documents.controller";
import { FormatDocumentsService } from "./format-documents.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FormatDocument,
      TemplateDocument,
    ]),
  ],
  controllers: [FormatDocumentsController],
  providers: [FormatDocumentsService],
})
export class FormatDocumentsModule {}