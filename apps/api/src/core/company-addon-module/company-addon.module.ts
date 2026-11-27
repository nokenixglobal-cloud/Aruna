//=======================================================
// apps/api/src/core/company-addon-module/company-addon.module.ts
//=======================================================

import {
  Module,
} from '@nestjs/common';

import {
  TypeOrmModule,
} from '@nestjs/typeorm';

import {
  CompanyAddonEntity,
} from './entities/company-addon.entity';

import {
  CompanyAddonRepository,
} from './repositories/company-addon.repository';

import {
  CompanyAddonService,
} from './company-addon.service';

import {
  CompanyAddonController,
} from './company-addon.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CompanyAddonEntity,
    ]),
  ],

  controllers: [
    CompanyAddonController,
  ],

  providers: [
    CompanyAddonRepository,
    CompanyAddonService,
  ],

  exports: [
    CompanyAddonRepository,
    CompanyAddonService,
  ],
})
export class CompanyAddonModule {}