//=======================================================================
// D:\aruna\apps\api\src\app-users\addresses\user-addresses.controller.ts
//=======================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

import { UserAddressesService } from "./user-addresses.service";
import { CreateAddressDto } from "./dto/create-address.dto";
import { UpdateAddressDto } from "./dto/update-address.dto";

@UseGuards(AuthGuard("jwt-user"))
@Controller("user/addresses")
export class UserAddressesController {
  constructor(private readonly service: UserAddressesService) {}

  // ===============================
  // GET LIST ADDRESSES
  // ===============================
  @Get()
  getAddresses(@Req() req: any) {
    return this.service.getAddresses(req.user.id);
  }

  // ===============================
  // CREATE ADDRESS
  // ===============================
  @Post()
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  )
  createAddress(
    @Req() req: any,
    @Body() dto: CreateAddressDto
  ) {
    return this.service.createAddress(req.user.id, dto);
  }

  // ===============================
  // UPDATE ADDRESS
  // ===============================
  @Put(":id")
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  )
  updateAddress(
    @Req() req: any,
    @Param("id") id: string,
    @Body() dto: UpdateAddressDto
  ) {
    return this.service.updateAddress(req.user.id, id, dto);
  }

  // ===============================
  // DELETE ADDRESS (SOFT DELETE)
  // ===============================
  @Delete(":id")
  deleteAddress(
    @Req() req: any,
    @Param("id") id: string
  ) {
    return this.service.deleteAddress(req.user.id, id);
  }

  // ===============================
  // SET PRIMARY ADDRESS
  // ===============================
  @Put(":id/set-primary")
  setPrimary(
    @Req() req: any,
    @Param("id") id: string
  ) {
    return this.service.setPrimaryAddress(req.user.id, id);
  }
}
