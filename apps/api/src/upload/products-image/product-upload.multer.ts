//=====================================================================
// apps/api/src/upload/products-image/product-upload.multer.ts
//=====================================================================

import { memoryStorage } from "multer";

/* =====================================================
 * PATH
 * ===================================================== */

/* =====================================================
 * IMAGE UPLOAD
 * ===================================================== */

export const productImageMulter = () => ({
  storage: memoryStorage(),

  fileFilter: (
    _req,
    file,
    cb,
  ) => {
    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
    ];

    if (
      !allowedTypes.includes(
        file.mimetype,
      )
    ) {
      return cb(
        new Error(
          "Format file gambar tidak diizinkan",
        ),
        false,
      );
    }

    cb(
      null,
      true,
    );
  },

  limits: {
    fileSize:
      5 * 1024 * 1024,
  },
});

/* =====================================================
 * VIDEO UPLOAD
 * ===================================================== */

export const productVideoMulter = () => ({
  storage: memoryStorage(),

  fileFilter: (
    _req,
    file,
    cb,
  ) => {
    const allowedTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];

    if (
      !allowedTypes.includes(
        file.mimetype,
      )
    ) {
      return cb(
        new Error(
          "Format video tidak diizinkan. Gunakan MP4, WEBM, atau MOV.",
        ),
        false,
      );
    }

    cb(
      null,
      true,
    );
  },

  limits: {
    fileSize:
      50 * 1024 * 1024,
  },
});
