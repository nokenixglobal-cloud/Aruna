//==================================================================
// D:\aruna\apps\api\src\system\auth\register\register.controller.ts
//==================================================================

import { Controller, Post, Body } from '@nestjs/common';
import { RegisterService } from './register.service';
import { RegisterDto } from './dto/register.dto';

@Controller('auth/register')
export class RegisterController {
  constructor(private readonly service: RegisterService) {}

  @Post()
  async register(@Body() dto: RegisterDto) {
    return {
      message: 'Registrasi berhasil',
      user: await this.service.register(dto),
    };
  }
}
