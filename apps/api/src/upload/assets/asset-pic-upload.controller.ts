//===================================================================
// apps\api\src\upload\assets\asset-pic-upload.controller.ts
//===================================================================

import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from "@nestjs/common";

import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { uploadAssetFile } from "./asset-upload.s3";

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

  if (!file.mimetype.match(/\/(pdf|jpg|jpeg|png)$/)) {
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

@Controller("upload/assets-pic")
export class AssetPicUploadController {

  /* =========================================================
     UPLOAD FOTO SERAH TERIMA
  ========================================================= */

  @Post("foto")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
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

    return uploadAssetFile("assets-serah-terima-foto", "asset-pic", file);
  }

  /* =========================================================
     UPLOAD DOKUMEN BAST
  ========================================================= */

  @Post("document")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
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

    return uploadAssetFile("assets-serah-terima-document", "asset-bast", file);
  }
}
