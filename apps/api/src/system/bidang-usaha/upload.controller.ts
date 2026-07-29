//===============================================================
// D:\aruna\apps\api\src\system\bidang-usaha\upload.controller.ts
//===============================================================

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname } from "path";

@Controller("upload/business-field")
export class UploadBidangUsahaController {
  @Post()
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: "./uploads/business-fields",
        filename: (_, file, cb) => {
          const name =
            "bidang-" +
            Date.now() +
            extname(file.originalname);
          cb(null, name);
        },
      }),
    })
  )
  upload(@UploadedFile() file: Express.Multer.File) {
    return {
      path: `/uploads/business-fields/${file.filename}`,
    };
  }
}
