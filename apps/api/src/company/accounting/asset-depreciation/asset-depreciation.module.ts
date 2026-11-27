import { Module } from '@nestjs/common';
import { AuthModule } from '../../../system/auth/auth.module';
import { AssetDepreciationController } from './asset-depreciation.controller';
import { AssetDepreciationService } from './asset-depreciation.service';

@Module({
  imports: [AuthModule],
  controllers: [AssetDepreciationController],
  providers: [AssetDepreciationService],
  exports: [AssetDepreciationService],
})
export class AssetDepreciationModule {}
