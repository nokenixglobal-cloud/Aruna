//============================================================
// D:\aruna\apps\api\src\upload\unit-logo\unit-logo.service.ts
//============================================================

import { Injectable } from "@nestjs/common";

@Injectable()
export class UnitLogoUploadService {
  buildFileUrl(folder: string, filename: string) {
    return `/uploads/${folder}/${filename}`;
  }
}