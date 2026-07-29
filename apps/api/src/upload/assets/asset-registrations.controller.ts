//======================================================================
// D:\aruna\apps\api\src\upload\assets\asset-registrations.controller.ts
//======================================================================

import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from "@nestjs/common";

import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname } from "path";
import { randomUUID } from "crypto";

/* =========================================================
   SAFE FILE NAME
========================================================= */

function safeFileName(prefix: string, file: Express.Multer.File) {

  const uuid = randomUUID();
  const timestamp = Date.now();
  const ext = extname(file.originalname);

  return `${prefix}-${uuid}-${timestamp}${ext}`;
}

/* =========================================================
   FILTER FOTO
========================================================= */

function imageFilter(
  req: any,
  file: Express.Multer.File,
  cb: any
) {

  if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
    return cb(
      new BadRequestException("Format foto tidak valid"),
      false
    );
  }

  cb(null, true);
}

/* =========================================================
   FILTER DOKUMEN
========================================================= */

function documentFilter(
  req: any,
  file: Express.Multer.File,
  cb: any
) {

  if (!file.mimetype.match(/\/(pdf|doc|docx|xls|xlsx)$/)) {
    return cb(
      new BadRequestException("Format dokumen tidak valid"),
      false
    );
  }

  cb(null, true);
}

/* =========================================================
   CONTROLLER
========================================================= */

@Controller("upload/assets")
export class AssetRegistrationsUploadController {

  /* =========================================================
     UPLOAD FOTO ASET
  ========================================================= */

  @Post("foto")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: "uploads/assets-company",
        filename: (req, file, cb) => {
          cb(null, safeFileName("asset-foto", file));
        },
      }),
      fileFilter: imageFilter,
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    })
  )
  uploadFoto(@UploadedFile() file: Express.Multer.File) {

    if (!file) {
      throw new BadRequestException("File tidak ditemukan");
    }

    return {
      success: true,
      path: `/uploads/assets-company/${file.filename}`,
      filename: file.filename,
    };
  }

  /* =========================================================
     UPLOAD DOKUMEN ASET
  ========================================================= */

  @Post("document")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: "uploads/assets-company",
        filename: (req, file, cb) => {
          cb(null, safeFileName("asset-doc", file));
        },
      }),
      fileFilter: documentFilter,
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    })
  )
  uploadDocument(@UploadedFile() file: Express.Multer.File) {

    if (!file) {
      throw new BadRequestException("File tidak ditemukan");
    }

    return {
      success: true,
      path: `/uploads/assets-company/${file.filename}`,
      filename: file.filename,
    };
  }
}