import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyDocument } from './entities/company-document.entity';
import { CompanyDocumentsController } from './company-documents.controller';
import { CompanyDocumentsService } from './company-documents.service';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyDocument])],
  controllers: [CompanyDocumentsController],
  providers: [CompanyDocumentsService],
  exports: [CompanyDocumentsService],
})
export class CompanyDocumentsModule {}
