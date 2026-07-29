//===============================================================================
// D:\aruna\apps\api\src\upload\anggota-documents\anggota-documents.controller.ts
//===============================================================================

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Body,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname, join } from "path";
import { readdirSync, unlinkSync, existsSync, mkdirSync } from "fs";
import { v4 as uuid } from "uuid";

@Controller("upload/anggota")
export class AnggotaDocumentsController {

  @Post("file")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = "./uploads/anggota-documents";

          // pastikan folder ada
          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath, { recursive: true });
          }

          cb(null, uploadPath);
        },

        filename: (req: any, file, cb) => {
          const anggotaId = req.body.anggota_id || "temp";
          const extension = extname(file.originalname);
          const folderPath = "./uploads/anggota-documents";

          // 🔥 BUAT FILE BARU PAKAI UUID
          const newFilename = `anggota_${anggotaId}_${uuid()}${extension}`;
          cb(null, newFilename);
        },
      }),

      fileFilter: (req, file, cb) => {
        const allowed = [
          "image/jpeg",
          "image/jpg",
          "image/png",
          "image/webp",
          "application/pdf",
        ];

        if (!allowed.includes(file.mimetype)) {
          cb(new BadRequestException("Format file tidak didukung"), false);
        }

        cb(null, true);
      },

      limits: { fileSize: 5 * 1024 * 1024 }, // max 5MB
    }),
  )
  upload(@UploadedFile() file: Express.Multer.File) {
    return {
      url: `/uploads/anggota-documents/${file.filename}`,
    };
  }
}
