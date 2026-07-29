//===========================================================
// D:\aruna\apps\api\src\sales\customers\customuers.module.ts
//===========================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CustomersController } from "./customers.controller";
import { CustomersService } from "./customers.service";

import { Customer } from "./entities/customer.entity";
import { CustomerType } from "../customer-types/entities/customer-type.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Customer,
      CustomerType, // 🔥 biar relasi bisa dipakai (join)
    ]),
  ],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule {}