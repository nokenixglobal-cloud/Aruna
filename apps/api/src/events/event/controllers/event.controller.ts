//==========================================================
// apps\api\src\events\event\controllers\event.controller.ts
//==========================================================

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
import { memoryStorage } from "multer";
import { extname } from "path";
import { randomUUID } from "crypto";
import { BadRequestException } from "@nestjs/common";
import { S3ObjectStorageService } from "../../../upload/s3-object-storage.service";

const allowedImageTypes = new Set(["image/png", "image/jpeg", "image/webp"]);

@Controller("events")
export class EventController {
  constructor(
    private service: EventService,
    private readonly s3Storage: S3ObjectStorageService,
  ) {}

  private async saveBanner(file?: Express.Multer.File) {
    if (!file) return undefined;
    const extension = extname(file.originalname).toLowerCase();
    if (!file.buffer?.length || !allowedImageTypes.has(file.mimetype) || ![".png", ".jpg", ".jpeg", ".webp"].includes(extension)) {
      throw new BadRequestException("Format banner harus PNG, JPG, atau WebP.");
    }
    const filename = `event-${randomUUID()}${extension}`;
    await this.s3Storage.put(`event-banner/${filename}`, file.buffer, file.mimetype);
    file.filename = filename;
    return file;
  }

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
      storage: memoryStorage(),
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  create(
    @UploadedFile() file: Express.Multer.File,
    @Req() req,
    @Body() body,
  ) {
    return this.saveBanner(file).then((saved) => this.service.createFromForm(body, saved, req.user));
  }

  // ================= UPDATE EVENT =================
  @Put(":id")
  @UseGuards(AuthGuard("jwt-user"))
  @UseInterceptors(
    FileInterceptor("banner", {
      storage: memoryStorage(),
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  update(
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body,
  ) {
    return this.saveBanner(file).then((saved) => this.service.update(id, body, saved));
  }

  @Put(":id/delete")
  @UseGuards(AuthGuard("jwt-user"))
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}
