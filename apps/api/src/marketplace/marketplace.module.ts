//==============================================
// apps\api\src\marketplace\marketplace.module.ts
//==============================================

import { Module } from '@nestjs/common';

import { CartModule } from './cart/cart.module';
import { ChatModule } from './chat/chat.module';
import { MarketplaceFeesModule } from './marketplace-fees/marketplace-fees.module';
import { ProductMarketplaceModule } from './product-marketplace/product-marketplace.module';
import { RFQCenterModule } from './rfq-center/rfq-center.module';

@Module({
  imports: [
    CartModule,
    ChatModule,
    MarketplaceFeesModule,
    ProductMarketplaceModule,
    RFQCenterModule,
  ],
})
export class MarketplaceModule {}
