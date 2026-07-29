//===========================================================
// D:\aruna\apps\api\src\settings\security\security.module.ts
//===========================================================

import { Module } from '@nestjs/common';
import { SecurityController } from './controllers/security.controller';
import { SecurityService } from './services/security.service';
import { AuditController } from './controllers/audit.controller';
import { AuditService } from './services/audit.service';
import { LegalController } from './controllers/legal.controller';
import { LegalService } from './services/legal.service';
import { AccessController } from './controllers/access.controller';
import { AccessService } from './services/access.service';
import { ApiKeysController } from './controllers/api-keys.controller';
import { ApiKeysService } from './services/api-keys.service';
import { SessionsController } from './controllers/sessions.controller';
import { SessionsService } from './services/sessions.service';
import { NetworkController } from './controllers/network.controller';
import { NetworkService } from './services/network.service';

@Module({
  controllers: [
    SecurityController,
    AuditController,
    LegalController,
    AccessController,
    ApiKeysController,
    SessionsController,
    NetworkController,
  ],
  providers: [
    SecurityService,
    AuditService,
    LegalService,
    AccessService,
    ApiKeysService,
    SessionsService,
    NetworkService,
  ],
})
export class SecurityModule {}

