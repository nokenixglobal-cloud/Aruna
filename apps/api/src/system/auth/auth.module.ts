//=================================================
// D:\aruna\apps\api\src\system\auth\auth.module.ts
//=================================================

import { Module } from '@nestjs/common';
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

// REGISTER
import { RegisterController } from './register/register.controller';
import { RegisterService } from './register/register.service';
import { ProfileModule } from '../../app-users/profile/profile.module';

@Module({
  imports: [
    DatabaseModule,
    ProfileModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default_secret', 
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [
    AdminAuthController,
    UserAuthController,
    RegisterController, 
    AuthCheckController,
  ],
  providers: [
    // SERVICES
    AdminAuthService,
    UserAuthService,
    RegisterService, 

    // STRATEGIES
    JwtAdminStrategy,
    JwtUserStrategy,
  ],
  exports: [
    AdminAuthService,
    UserAuthService,
    RegisterService,
    JwtAdminStrategy,
    JwtUserStrategy,
  ],
})
export class AuthModule {}
