//============================================
// apps\api\src\common\multer\multer.config.ts
//============================================

import { memoryStorage } from "multer";

/**
 * =====================================================
 * STORAGE UNTUK DOKUMEN TENANT (COMPANY / UNIT)
 * - Dipakai oleh USER
 * - Path konsisten dengan file_url di DB
 * - Aman dari folder "undefined"
 * =====================================================
 */
export const tenantDocumentStorage = (type: "company" | "unit") =>
  memoryStorage();

/**
 * =====================================================
 * STORAGE UNTUK TEMPLATE DOKUMEN SYSTEM (ADMIN)
 * - Dipakai oleh SUPER ADMIN / ADMIN
 * - Path statis & aman
 * =====================================================
 */
export const systemTemplateStorage = memoryStorage();
