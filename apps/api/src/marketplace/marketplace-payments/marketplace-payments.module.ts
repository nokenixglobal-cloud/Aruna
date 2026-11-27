import { Module } from "@nestjs/common";
import { MarketplacePaymentsService } from "./marketplace-payments.service";
import { NotificationsModule } from "../../notifications/notifications.module";

@Module({
  imports: [NotificationsModule],
  providers: [MarketplacePaymentsService],
  exports: [MarketplacePaymentsService],
})
export class MarketplacePaymentsModule {}
