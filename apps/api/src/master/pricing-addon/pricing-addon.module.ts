//======================================================
// apps/api/src/master/pricing-addon/pricing-addon.module.ts
//======================================================

import {
  Module,
} from "@nestjs/common";

import {
  Pool,
} from "pg";

import {
  PricingAddonController,
} from "./pricing-addon.controller";

import {
  PricingAddonService,
} from "./pricing-addon.service";

import {
  PricingAddonRepository,
} from "./repositories/pricing-addon.repository";

import {
  AddonModuleRepository,
} from "../addon-modules/repositories/addon-module.repository";


/* =====================================================
   MODULE
===================================================== */

@Module({

  controllers: [
    PricingAddonController,
  ],

  providers: [

    PricingAddonService,

    PricingAddonRepository,

    AddonModuleRepository,

    {
      provide: Pool,

      useFactory: () => {

        return new Pool({
          connectionString:
            process.env.DATABASE_URL,
        });

      },
    },

  ],

  exports: [

    PricingAddonService,

    PricingAddonRepository,

  ],

})
export class PricingAddonModule {}