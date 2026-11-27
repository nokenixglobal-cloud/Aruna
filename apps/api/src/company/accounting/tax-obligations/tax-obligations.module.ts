import { Module } from '@nestjs/common';
import { AuthModule } from '../../../system/auth/auth.module';
import { TaxObligationsController } from './tax-obligations.controller';
import { TaxObligationsService } from './tax-obligations.service';

@Module({
  imports: [AuthModule],
  controllers: [TaxObligationsController],
  providers: [TaxObligationsService],
  exports: [TaxObligationsService],
})
export class TaxObligationsModule {}
