import { Module } from "@nestjs/common";
import { RFQCenterController } from "./rfq-center.controller";
import { RFQCenterService } from "./rfq-center.service";
import { RFQExecutionService } from "./rfq-execution.service";
import { NotificationsModule } from "../../notifications/notifications.module";
import { RfqUploadModule } from "../../upload/rfq/rfq-upload.module";

@Module({
  imports: [NotificationsModule, RfqUploadModule],
  controllers: [RFQCenterController],
  providers: [RFQCenterService, RFQExecutionService],
  exports: [RFQCenterService],
})
export class RFQCenterModule {}
