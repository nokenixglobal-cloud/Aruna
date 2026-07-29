//============================================================
// D:\aruna\apps\api\src\app-users\payments\payments.module.ts
//============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PaymentsService } from "./payments.service";
import { PaymentsController } from "./payments.controller";
import { UserPaymentMethod } from "./entities/user-payment-method.entity";

@Module({
  imports: [TypeOrmModule.forFeature([UserPaymentMethod])],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
