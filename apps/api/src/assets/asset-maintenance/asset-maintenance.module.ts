import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ApprovalEngineModule } from "../../core/approval-engine/approval-engine.module";
import { CompanyAssets } from "../company-assets/entities/company-assets.entity";
import { AssetMaintenance } from "./entities/asset-maintenance.entity";
import { AssetMaintenanceController } from "./asset-maintenance.controller";
import { AssetMaintenanceService } from "./asset-maintenance.service";

@Module({
  imports: [TypeOrmModule.forFeature([AssetMaintenance, CompanyAssets]), ApprovalEngineModule],
  controllers: [AssetMaintenanceController],
  providers: [AssetMaintenanceService],
})
export class AssetMaintenanceModule {}
