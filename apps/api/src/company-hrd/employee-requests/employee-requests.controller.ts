//=================================================================================
// D:\aruna\apps\api\src\company-hrd\employee-requests\employee-requests.controller.ts
//=================================================================================

import {
  Controller,
  Post,
  Body,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserGuard } from '../../system/users/user.guard';

import { EmployeeRequestsService } from './employee-requests.service';
import { CreateRequestDto } from './dto/create-request.dto';
import { Param } from '@nestjs/common';

@Controller('company-hrd/employee-requests')
@UseGuards(AuthGuard('jwt-user'), UserGuard)
export class EmployeeRequestsController {
  constructor(private readonly service: EmployeeRequestsService) {}

  // ================= CREATE =================
  @Post()
  create(@Req() req: any, @Body() dto: CreateRequestDto) {
    return this.service.create(req.user, dto);
  }

	// ================= GET BY ID =================
	@Get(":id")
	findOne(@Param("id") id: string, @Req() req: any) {
		return this.service.findOne(id, req.user);
	}
  
  // ================= GET MY REQUESTS =================
  @Get()
  findMy(@Req() req: any) {
    return this.service.findMyRequests(req.user);
  }
}