//=============================================================================
// D:\aruna\apps\api\src\modules\inventory\product-outflow-reasons\outflow-reasons.module.ts
//=============================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { OutflowReasonEntity } from "./entities/outflow-reasons.entity";
import { OutflowReasonsController } from "./outflow-reasons.controller";
import { OutflowReasonsService } from "./outflow-reasons.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OutflowReasonEntity,
    ]),
  ],
  controllers: [
    OutflowReasonsController,
  ],
  providers: [
    OutflowReasonsService,
  ],
  exports: [
    OutflowReasonsService,
  ],
})
export class OutflowReasonsModule {}