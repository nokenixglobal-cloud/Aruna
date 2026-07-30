//==================================================
// apps\api\src\system\settings\templates\templates.controller.ts
//==================================================

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname } from "path";

import { TemplatesService } from "./templates.service";
import { CreateTemplateDto } from "./dto/create-template.dto";
import { UpdateTemplateDto } from "./dto/update-template.dto";

@Controller("admin/settings/templates")
export class TemplatesController {
  constructor(private readonly service: TemplatesService) {}

  /* ========================================================= */
  /* ======================= CREATE ========================== */
  /* ========================================================= */

  @Post()
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: "./uploads/templates",
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + "-" + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);

          const baseName = file.originalname.replace(ext, "");

          const safeName = baseName
            .replace(/\s+/g, "-")
            .replace(/[^a-zA-Z0-9.-]/g, "")
            .toLowerCase();

          cb(null, `${uniqueSuffix}-${safeName}${ext}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        const allowed = [
          "application/pdf",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "application/msword",
        ];

        if (!allowed.includes(file.mimetype)) {
          return cb(
            new BadRequestException(
              "Format file tidak didukung. Gunakan PDF / DOC / DOCX",
            ),
            false,
          );
        }

        cb(null, true);
      },
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
  )
  async create(
    @Body() dto: CreateTemplateDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException("File template wajib diupload");
    }

    return this.service.create(dto, file);
  }

  @Get(":id/html")
  async getTemplateHtml(@Param("id") id: string) {
    return this.service.getTemplateHtml(id);
  }  
  /* ========================================================= */
  /* ======================= READ ============================ */
  /* ========================================================= */

	@Get()
	async findAll() {
		const data = await this.service.findAll();
		return { data };
	}

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.service.findOne(id);
  }

  /* ========================================================= */
  /* ======================= UPDATE ========================== */
  /* ========================================================= */

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateTemplateDto) {
    return this.service.update(id, dto);
  }

  /* ========================================================= */
  /* ======================= TOGGLE ========================== */
  /* ========================================================= */

  @Patch(":id/toggle")
  toggle(@Param("id") id: string) {
    return this.service.toggleActive(id);
  }

  /* ========================================================= */
  /* ======================= DELETE ========================== */
  /* ========================================================= */

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}