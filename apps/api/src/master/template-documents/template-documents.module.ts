// ===================================================================
// apps\api\src\master\template-documents\template-documents.module.ts
// ===================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TemplateDocument } from '../template-documents/entities/template.entity';
import { TemplatesController } from '../template-documents/templates.controller';
import { TemplatesService } from '../template-documents/templates.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TemplateDocument,  
    ]),
  ],
  controllers: [
    TemplatesController,  
  ],
  providers: [
    TemplatesService,  
  ],
})
export class TemplateDocumentsModule {}