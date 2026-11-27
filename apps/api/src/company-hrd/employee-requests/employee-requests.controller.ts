//===========================================================================
// apps/api/src/company-hrd/employee-requests/employee-requests.controller.ts
//===========================================================================

import {
  Controller,
  Post,
  Body,
  Get,
  Req,
  UseGuards,
  Param,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";

import { UserGuard } from "../../core/users/user.guard";

import { EmployeeRequestsService } from "./employee-requests.service";

import { CreateRequestDto } from "./dto/create-request.dto";


@Controller("company-hrd/employee-requests")

@UseGuards(
  AuthGuard("jwt-user"),
  UserGuard,
)

export class EmployeeRequestsController {

  constructor(
    private readonly service:
      EmployeeRequestsService,
  ) {}


  // ============================================================
  // CREATE REQUEST
  // ============================================================

  @Post()
  async create(
    @Req() req: any,
    @Body() dto: CreateRequestDto,
  ) {

    return this.service.create(
      req.user,
      dto,
    );
  }


  // ============================================================
  // GET COMPANY REQUESTS (FOR HR & PAYROLL)
  // ============================================================

  @Get("company")
  async findCompanyRequests(
    @Req() req: any,
  ) {
    return this.service.findCompanyRequests(req.user);
  }


  // ============================================================
  // GET REQUEST BY ID
  // ============================================================

  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @Req() req: any,
  ) {

    return this.service.findOne(
      id,
      req.user,
    );
  }


  // ============================================================
  // GET MY REQUESTS
  // ============================================================

  @Get()
  async findMy(
    @Req() req: any,
  ) {

    return this.service.findMyRequests(
      req.user,
    );
  }

}
