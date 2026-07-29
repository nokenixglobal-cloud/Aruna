//=======================================================
// D:\aruna\apps\api\src\modules\upload\upload.service.ts
//=======================================================

import { Injectable } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";

@Injectable()
export class UploadService {
  // ======================================================
  // HELPERS
  // ======================================================
  private ensureDir(dir: string) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private deleteIfExists(filePath: string) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  // ======================================================
  // ROOT UPLOAD (SESUAI main.ts)
  // ======================================================
  private uploadsRoot = path.join(process.cwd(), "uploads");

  // ======================================================
  // COMPANY LOGO
  // uploads/company-logo/company_<companyId>.<ext>
  // ======================================================
  saveCompanyLogo(companyId: string, file: Express.Multer.File) {
    if (!file) return null;

    const ext = path.extname(file.originalname);
    const filename = `company_${companyId}${ext}`;

    const dir = path.join(this.uploadsRoot, "company-logo");
    const target = path.join(dir, filename);

    this.ensureDir(dir);
    this.deleteIfExists(target);

    // 🔥 SUPPORT MEMORY & DISK STORAGE
    if (file.buffer) {
      fs.writeFileSync(target, file.buffer);
    } else if (file.path) {
      fs.renameSync(file.path, target);
    } else {
      throw new Error("File tidak valid");
    }

    return filename;
  }


  // ======================================================
  // UNIT LOGO
  // uploads/logo-unit/unit_<userId>_<unitKey>.<ext>
  // ======================================================
  saveUnitLogo(userId: string, unitKey: string, file: Express.Multer.File) {
    if (!file) return null;

    const ext = path.extname(file.originalname);
    const filename = `unit_${userId}_${unitKey}${ext}`;

    const dir = path.join(this.uploadsRoot, "logo-unit");
    const target = path.join(dir, filename);

    this.ensureDir(dir);
    this.deleteIfExists(target);

    fs.renameSync(file.path, target);
    return filename;
  }

  // ======================================================
  // BANK LOGO
  // uploads/logo-banks/<userId>/<filename>
  // ======================================================
  saveCashAccountLogo(userId: string, file: Express.Multer.File) {
    const dir = path.join(this.uploadsRoot, "logo-banks", userId);
    this.ensureDir(dir);

    const filename = `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`;
    const filepath = path.join(dir, filename);

    // Jika file berasal dari multer memory storage -> buffer OK
    if (file.buffer) {
      fs.writeFileSync(filepath, file.buffer);
    } else {
      // Jika berasal dari disk storage -> pindahkan
      fs.renameSync(file.path, filepath);
    }

    return filename;
  }

  // >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
  // ==== TAMBAHAN PENTING UNTUK THUMBNAIL / READ PATH ==== //
  // >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
  getCashAccountLogoPath(userId: string, filename: string) {
    // menghasilkan path absolut sesuai struktur saveCashAccountLogo
    const filepath = path.join(this.uploadsRoot, "logo-banks", userId, filename);
    return filepath;
  }

  // ======================================================
  // USER PHOTO
  // uploads/foto-user/user_<userId>.<ext>
  // ======================================================
  saveUserPhoto(userId: string, file: Express.Multer.File) {
    if (!file) return null;

    const ext = path.extname(file.originalname);
    const filename = `user_${userId}${ext}`;

    const dir = path.join(this.uploadsRoot, "foto-user");
    const target = path.join(dir, filename);

    this.ensureDir(dir);
    this.deleteIfExists(target);

    fs.renameSync(file.path, target);
    return filename;
  }
}
