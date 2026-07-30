//=================================================================
// apps\api\src\company\company-supplier\company-supplier.module.ts
//=================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { SupplierEntity } from "./entities/supplier.entity";
import { CompanySupplierController } from "./company-supplier.controller";
import { CompanySupplierService } from "./company-supplier.service";

@Module({
  imports: [TypeOrmModule.forFeature([SupplierEntity])],
  controllers: [CompanySupplierController],
  providers: [CompanySupplierService],
  exports: [CompanySupplierService],
})
export class CompanySupplierModule {}