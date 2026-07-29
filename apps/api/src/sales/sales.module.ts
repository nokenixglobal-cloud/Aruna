//============================================
// D:\aruna\apps\api\src\sales\sales.module.ts
//============================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Voucher
import { VoucherModule } from './sales.voucher/voucher.module';
import { CustomerTypesModule } from './customer-types/customer-types.module';
import { CustomersModule } from './customers/customuers.module';
import { SalesTransactionsModule } from './sales.transactions/sales.transactions.module';
import { SalesOrderModule } from './sales.order/sales.order.module';


@Module({
  imports: [
    TypeOrmModule.forFeature([]),
    VoucherModule, 
    CustomerTypesModule,
    CustomersModule,
    SalesTransactionsModule,
    SalesOrderModule,
  ],
  exports: [
    VoucherModule,
  ],
})
export class SalesModule {}
