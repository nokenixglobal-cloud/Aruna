//============================================================
// apps\api\src\core\onboarding-step\onboarding-step.module.ts
//============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OnboardingStepEntity } from "./entities/onboarding-step.entity";
import { OnboardingStepService } from "./onboarding-step.service";
import { OnboardingStepController } from "./onboarding-step.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OnboardingStepEntity,
    ]),
  ],

  controllers: [
    OnboardingStepController,
  ],

  providers: [
    OnboardingStepService,
  ],

  exports: [
    OnboardingStepService,
  ],
})
export class OnboardingStepModule {}