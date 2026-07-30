//========================================================
// apps\api\src\system\ai\ai.controller.ts
//========================================================

import { Controller, Post, Body } from "@nestjs/common";
import { AiService } from "./ai.service";

@Controller("admin/ai")
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post("chat")
  async chat(@Body() body: { message: string; mode: string }) {
    return this.aiService.chat(body.message, body.mode);
  }
}
