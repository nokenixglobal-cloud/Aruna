//=================================================
// apps\api\src\system\auth\auth.module.ts
//=================================================

import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { DatabaseModule } from '../../database/database.module';

import { AuthCheckController } from "./auth-check.controller";

// --- ADMIN AUTH ---
import { AdminAuthController } from './auth-admin/admin.auth.controller';
import { AdminAuthService } from './auth-admin/admin.auth.service';
import { JwtAdminStrategy } from './auth-admin/jwt.admin.strategy';

// --- USER AUTH ---
import { UserAuthController } from './auth-user/user.auth.controller';
import { UserAuthService } from './auth-user/user.auth.service';
import { JwtUserStrategy } from './auth-user/jwt.user.strategy';
import { PasswordLinkService } from './auth-user/password-link.service';
import { BusinessSecurityController } from './auth-user/business-security.controller';
import { BusinessSecurityService } from './auth-user/business-security.service';
import { BusinessAuditLogInterceptor } from './auth-user/business-audit-log.interceptor';

// REGISTER
import { RegisterController } from './register/register.controller';
import { RegisterService } from './register/register.service';
import { ProfileModule } from '../../app-users/profile/profile.module';
import { NotificationsModule } from '../../notifications/notifications.module';

@Module({
  imports: [
    DatabaseModule,
    ProfileModule,
    NotificationsModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default_secret', 
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [
    AdminAuthController,
    UserAuthController,
    BusinessSecurityController,
    RegisterController, 
    AuthCheckController,
  ],
  providers: [
    // SERVICES
    AdminAuthService,
    UserAuthService,
    BusinessSecurityService,
    PasswordLinkService,
    RegisterService, 

    // STRATEGIES
    JwtAdminStrategy,
    JwtUserStrategy,
    { provide: APP_INTERCEPTOR, useClass: BusinessAuditLogInterceptor },
  ],
  exports: [
    AdminAuthService,
    UserAuthService,
    PasswordLinkService,
    RegisterService,
    JwtAdminStrategy,
    JwtUserStrategy,
  ],
})
export class AuthModule {}
