//===========================================================
// D:\aruna\apps\api\src\system\auth\auth-check.controller.ts
//===========================================================

import { Controller, Get, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

@Controller("auth")
export class AuthCheckController {
  @Get("check")
  @UseGuards(AuthGuard("jwt-user"))
  check(@Req() req: any) {
    return { user: req.user ?? null };
  }
}
