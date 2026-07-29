//=============================================================
// D:\aruna\apps\api\src\koperasi\penarikan\penarikan.module.ts
//=============================================================

import { Module } from '@nestjs/common';
import { PenarikanController } from './penarikan.controller';
import { PenarikanService } from './penarikan.service';
import { PenarikanPdfController } from './penarikan-pdf.controller';
import { PenarikanPdfService } from './penarikan-pdf.service';


@Module({
  controllers: [
    PenarikanController,
    PenarikanPdfController,
  ],
  providers: [
    PenarikanService,
    PenarikanPdfService,
  ],
})
export class PenarikanModule {}
