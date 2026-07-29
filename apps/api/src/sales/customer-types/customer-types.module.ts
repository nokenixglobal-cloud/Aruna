//===========================================================================
// D:\aruna\apps\api\src\sales\customer-types\customer-types.module.ts
//===========================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CustomerType } from "./entities/customer-type.entity";
import { CustomerTypesService } from "./customer-types.service";
import { CustomerTypesController } from "./customer-types.controller";

@Module({
  imports: [TypeOrmModule.forFeature([CustomerType])],
  controllers: [CustomerTypesController],
  providers: [CustomerTypesService],
})
export class CustomerTypesModule {}