import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PricingCompanyTypeEntity } from "./entities/pricing-company-type.entity";
import { PricingCompanyTypeController } from "./pricing-company-type.controller";
import { PricingCompanyTypeService } from "./pricing-company-type.service";

@Module({
  imports: [TypeOrmModule.forFeature([PricingCompanyTypeEntity])],
  controllers: [PricingCompanyTypeController],
  providers: [PricingCompanyTypeService],
  exports: [PricingCompanyTypeService],
})
export class PricingCompanyTypeModule {}
