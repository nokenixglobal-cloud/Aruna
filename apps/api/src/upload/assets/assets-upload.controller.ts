//=================================================================
// apps\api\src\upload\assets\assets-upload.controller.ts
//=================================================================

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

@Controller("upload/assets")
export class AssetsUploadController {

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

    return uploadAssetFile("assets-foto", "asset", file);
  }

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

    return uploadAssetFile("assets-document", "asset-doc", file);
  }
}
