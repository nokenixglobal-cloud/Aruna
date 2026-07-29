//======================================================
// D:\aruna\apps\api\src\modules\seller\seller.module.ts
//======================================================

import { Module } from "@nestjs/common";
import { SellerProductsController } from "./seller-products.controller";

@Module({
  controllers: [SellerProductsController],
})
export class SellerModule {}
