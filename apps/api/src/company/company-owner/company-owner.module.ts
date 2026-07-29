//=====================================================================
// D:\aruna\apps\api\src\company\company-owner\company-owner.module.ts
//=====================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CompanyOwner } from "./entity/company-owner.entity";
import { CompanyOwnerService } from "./company-owner.service";
import { CompanyOwnerController } from "./company-owner.controller";

@Module({
  imports: [TypeOrmModule.forFeature([CompanyOwner])],
  controllers: [CompanyOwnerController],
  providers: [CompanyOwnerService],
  exports: [CompanyOwnerService],
})
export class CompanyOwnerModule {}
