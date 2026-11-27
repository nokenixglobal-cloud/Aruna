import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Put,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TenantIdentityService } from './tenant-identity.service';
import { UpdateTenantIdentityDto } from './dto/update-tenant-identity.dto';

@UseGuards(AuthGuard('jwt-user'))
@Controller('tenant')
export class TenantIdentityController {
  constructor(private readonly service: TenantIdentityService) {}

  private getUserId(req: any): string {
    const userId = req.user?.id;
    if (!userId) throw new UnauthorizedException('Sesi pengguna tidak valid');
    return userId;
  }

  @Get(':id')
  async getTenant(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Req() req: any,
  ) {
    return this.service.getByIdForUser(id, this.getUserId(req));
  }

  @Put(':id')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  async updateTenant(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateTenantIdentityDto,
    @Req() req: any,
  ) {
    return this.service.updateForUser(id, this.getUserId(req), dto);
  }
}
