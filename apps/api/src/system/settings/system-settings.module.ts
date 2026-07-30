// ============================================================================
// apps\api\src\system\settings\system-settings.module.ts
// ============================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// PRICING
import { PricingBidangUsaha } from './pricing/entities/pricing.entity';
import { PricingController } from './pricing/pricing.controller';
import { PricingService } from './pricing/pricing.service';

// TEMPLATES (baru kita tambah)
import { TemplateDocument } from './templates/entities/template.entity';
import { TemplatesController } from './templates/templates.controller';
import { TemplatesService } from './templates/templates.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PricingBidangUsaha,
      TemplateDocument, // ⬅️ tambah entity template
    ]),
  ],
  controllers: [
    PricingController,
    TemplatesController, // ⬅️ aktifkan route templates
  ],
  providers: [
    PricingService,
    TemplatesService, // ⬅️ aktifkan service templates
  ],
})
export class SystemSettingsModule {}