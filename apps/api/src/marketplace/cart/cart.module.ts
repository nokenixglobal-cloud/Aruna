//======================================================
// apps\api\src\marketplace\cart\cart.module.ts
//======================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Cart } from "./entities/cart.entity";
import { CartItem } from "./entities/cart-item.entity";
import { CartService } from "./cart.service";
import { CartController } from "./cart.controller";
import { ProductEntity } from "../../productions/products/entities/product.entity";
import { ProductVariantEntity } from "../../productions/products/entities/product-variant.entity";
import { OrderModule } from "../../modules/inventory/order/order.module";
import { AssembledProductsModule } from "../../modules/assembled-products/assembled-products.module";
import { MarketplaceFeesModule } from "../marketplace-fees/marketplace-fees.module";
import { MarketplacePaymentsModule } from "../marketplace-payments/marketplace-payments.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Cart, CartItem, ProductEntity, ProductVariantEntity]),
    OrderModule,
    AssembledProductsModule,
    MarketplaceFeesModule,
    MarketplacePaymentsModule,
  ],
  controllers: [CartController],
  providers: [CartService],
})
export class CartModule {}
