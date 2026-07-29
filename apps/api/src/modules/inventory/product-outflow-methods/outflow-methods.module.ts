//=============================================================================
// D:\aruna\apps\api\src\modules\inventory\product-outflow-methods\outflow-methods.module.ts
//=============================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { OutflowMethodEntity } from "./entities/outflow-methods.entity";
import { OutflowMethodsController } from "./outflow-methods.controller";
import { OutflowMethodsService } from "./outflow-methods.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OutflowMethodEntity,
    ]),
  ],
  controllers: [
    OutflowMethodsController,
  ],
  providers: [
    OutflowMethodsService,
  ],
  exports: [
    OutflowMethodsService,
  ],
})
export class OutflowMethodsModule {}