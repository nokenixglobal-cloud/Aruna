//==================================================================
// D:\aruna\apps\api\src\upload\system-account\system-account-upload.service.ts
//==================================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";

@Injectable()
export class SystemAccountUploadService {
  private readonly uploadDir = path.join(
    process.cwd(),
    "uploads/system-accounts"
  );

  constructor() {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  uploadLogo(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException("File logo tidak ditemukan");
    }

    if (!file.mimetype.startsWith("image/")) {
      throw new BadRequestException("File harus berupa gambar");
    }

    const ext = path.extname(file.originalname);
    const filename = `system-account-${Date.now()}${ext}`;
    const filepath = path.join(this.uploadDir, filename);

    fs.writeFileSync(filepath, file.buffer);

    return {
      filename,
      path: `/uploads/system-accounts/${filename}`,
    };
  }
}
