//======================================================
// apps/api/src/master/addon-modules/addon-module.module.ts
//======================================================

import {
  Module,
} from "@nestjs/common";

import {
  AddonModuleController,
} from "./addon-module.controller";

import {
  AddonModuleService,
} from "./addon-module.service";

import {
  AddonModuleRepository,
} from "./repositories/addon-module.repository";

import {
  Pool,
} from "pg";


/* =====================================================
   MODULE
===================================================== */

@Module({
  controllers: [
    AddonModuleController,
  ],

  providers: [
    AddonModuleService,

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
    AddonModuleService,
    AddonModuleRepository,
  ],
})
export class AddonModuleModule {}