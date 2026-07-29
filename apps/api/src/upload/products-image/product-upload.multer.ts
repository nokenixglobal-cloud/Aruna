//=====================================================================
// D:\aruna\apps\api\src\upload\products-image\product-upload.multer.ts
//=====================================================================

import { diskStorage } from "multer";
import { extname } from "path";
import { ProductUploadService } from "./product-upload.service";

export const productImageMulter = (
  uploadService: ProductUploadService,
) => {
  uploadService.ensureDir();

  return {
    storage: diskStorage({
      destination: (_req, _file, cb) => {
        cb(null, uploadService.getFilePath(".."));
      },
      filename: (req, file, cb) => {
        const productId = req.query.productId as string;

        if (!productId) {
          return cb(new Error("productId wajib"), "");
        }

        const filename =
          `product-${productId}-${Date.now()}` +
          extname(file.originalname);

        cb(null, filename);
      },
    }),
    fileFilter: (_req, file, cb) => {
      if (!file.mimetype.startsWith("image/")) {
        return cb(new Error("Hanya file gambar"), false);
      }
      cb(null, true);
    },
    limits: {
      fileSize: 5 * 1024 * 1024,
    },
  };
};
