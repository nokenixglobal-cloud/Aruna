//=====================================================
// D:\aruna\apps\api\src\common\multer\multer.config.ts
//=====================================================

import { diskStorage } from "multer";
import * as path from "path";
import { ensureDirectoryExist } from "../utils/file.util";

/**
 * =====================================================
 * STORAGE UNTUK DOKUMEN TENANT (COMPANY / UNIT)
 * - Dipakai oleh USER
 * - Path konsisten dengan file_url di DB
 * - Aman dari folder "undefined"
 * =====================================================
 */
export const tenantDocumentStorage = (type: "company" | "unit") =>
  diskStorage({
    destination: (req, file, cb) => {
      try {
        const rawId =
          type === "company"
            ? req.body?.company_id
            : req.body?.unit_id;

        const id = Number(rawId);

        if (!id || Number.isNaN(id)) {
          return cb(
            new Error(
              `Upload gagal: ${type}_id tidak valid atau tidak dikirim`,
            ),
            "",
          );
        }

        // uploads/system/tenant-documents/company-1
        // uploads/system/tenant-documents/unit-2
        const uploadPath = path.join(
          process.cwd(),
          "uploads",
          "system",
          "tenant-documents",
          `${type}-${id}`,
        );

        ensureDirectoryExist(uploadPath);
        cb(null, uploadPath);
      } catch (err) {
        cb(err as Error, "");
      }
    },

    filename: (req, file, cb) => {
      const safeOriginalName = file.originalname
        .replace(/\s+/g, "-")
        .replace(/[^a-zA-Z0-9.\-_]/g, "");

      const filename = `${Date.now()}-${safeOriginalName}`;
      cb(null, filename);
    },
  });

/**
 * =====================================================
 * STORAGE UNTUK TEMPLATE DOKUMEN SYSTEM (ADMIN)
 * - Dipakai oleh SUPER ADMIN / ADMIN
 * - Path statis & aman
 * =====================================================
 */
export const systemTemplateStorage = diskStorage({
  destination: (req, file, cb) => {
    try {
      const uploadPath = path.join(
        process.cwd(),
        "uploads",
        "system",
        "templates",
      );

      ensureDirectoryExist(uploadPath);
      cb(null, uploadPath);
    } catch (err) {
      cb(err as Error, "");
    }
  },

  filename: (req, file, cb) => {
    const safeOriginalName = file.originalname
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9.\-_]/g, "");

    const filename = `${Date.now()}-${safeOriginalName}`;
    cb(null, filename);
  },
});
