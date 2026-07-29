//========================================================
// D:\aruna\apps\api\src\modules\tenants\tenants.module.ts
//========================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantEntity } from './entities/tenants.entity';
import { TenantsService } from './tenants.service';
import { TenantsController } from './tenants.controller';
import { UserEntity } from '../../app-users/bootstrap/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TenantEntity, UserEntity])],
  providers: [TenantsService],
  controllers: [TenantsController],
})
export class TenantsModule {}
