//===================================================
// D:\aruna\apps\api\src\app-users\app-user.module.ts
//===================================================

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from '../config/typeorm.config';

// BOOTSTRAP (getMe)
import { BootstrapModule } from './bootstrap/bootstrap.module';

// PROFILE MODULE (SUDAH DIPISAH)
import { ProfileModule } from './profile/profile.module';
import { UserAddressesModule } from './addresses/user-addresses.module';
import { PaymentsModule } from "./payments/payments.module";

// MODULE EXISTING
import { UserModule } from '../system/users/user.module';
import { CompanyCoreModule } from '../company/company-core/company.core.module';
import { UnitUsahaInitialModule } from '../system/unit-usaha-initial/unit.usaha.initial.module';
import { SetupAwalModule } from '../system/setup-awal/setup.awal.module';
import { BillingModule } from '../system/billing/billing.module';
import { UploadModule } from '../upload/upload.module';
import { AssetsModule } from '../assets/assets.module';

@Module({
  imports: [
    // ENV
    ConfigModule.forRoot({ isGlobal: true }),

    // DATABASE
    TypeOrmModule.forRoot(typeOrmConfig),

    // DOMAIN / FEATURE MODULE
    ProfileModule,       
    UserAddressesModule,
    PaymentsModule,
    BootstrapModule,

    UserModule,
    CompanyCoreModule,
    UnitUsahaInitialModule,
    SetupAwalModule,
    BillingModule,
    UploadModule,
    AssetsModule,
  ],
})
export class AppUserModule {}
