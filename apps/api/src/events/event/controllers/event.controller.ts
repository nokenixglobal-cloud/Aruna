//===================================================================
// D:\aruna\apps\api\src\events\event\controllers\event.controller.ts
//===================================================================

import {
  Controller,
  Post,
  Put,
  Get,
  Param,
  Body,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { AuthGuard } from "@nestjs/passport";
import { EventService } from "../services/event.service";
import { diskStorage } from "multer";
import { extname, join } from "path";
import * as fs from "fs";

const uploadDir = join(process.cwd(), "uploads/event-banner");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

@Controller("events")
export class EventController {
  constructor(private service: EventService) {}

  // PUBLIC
  @Get("public")
  findPublic() {
    return this.service.findPublic();
  }

  @Get("detail/:slug")
  findBySlug(@Param("slug") slug: string) {
    return this.service.findBySlug(slug);
  }

  // ORGANIZER
  @Get("my")
  @UseGuards(AuthGuard("jwt-user"))
  findMine(@Req() req) {
    return this.service.findByOrganizer(req.user.id);
  }

  // ================= CREATE EVENT =================
  @Post()
  @UseGuards(AuthGuard("jwt-user"))
  @UseInterceptors(
    FileInterceptor("banner", {
      storage: diskStorage({
        destination: uploadDir,
        filename: (_, file, cb) => {
          const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
          cb(null, `event-${unique}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  create(
    @UploadedFile() file: Express.Multer.File,
    @Req() req,
    @Body() body,
  ) {
    return this.service.createFromForm(body, file, req.user);
  }

  // ================= UPDATE EVENT =================
  @Put(":id")
  @UseGuards(AuthGuard("jwt-user"))
  @UseInterceptors(
    FileInterceptor("banner", {
      storage: diskStorage({
        destination: uploadDir,
        filename: (_, file, cb) => {
          const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
          cb(null, `event-${unique}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  update(
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body,
  ) {
    return this.service.update(id, body, file);
  }

  @Put(":id/delete")
  @UseGuards(AuthGuard("jwt-user"))
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}
