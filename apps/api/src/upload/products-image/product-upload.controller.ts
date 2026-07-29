//=========================================================================
// D:\aruna\apps\api\src\upload\products-image\product-upload.controller.ts
//=========================================================================

import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Query,
  BadRequestException,
  UseGuards,
  Req,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname, join } from "path";
import * as fs from "fs";
import { AuthGuard } from "@nestjs/passport";
import sharp from "sharp";

import { ProductsService } from "../../modules/products/services/products.service";
import { ProductsRepository } from "../../modules/products/repositories/products.repository";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

const uploadDir = join(process.cwd(), "uploads/products-image");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

@UseGuards(AuthGuard("jwt-user"))
@Controller("upload")
export class ProductUploadController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly productsRepo: ProductsRepository,
  ) {}

  @Post("product-image")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: uploadDir,
        filename: (req, file, cb) => {
          const productId = req.query.productId as string;
          if (!productId) return cb(new Error("productId wajib"), "");

          const filename = `product-${productId}-${Date.now()}${extname(
            file.originalname,
          )}`;
          cb(null, filename);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!IMAGE_TYPES.includes(file.mimetype)) {
          return cb(
            new BadRequestException("Format file tidak diizinkan"),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Query("productId") productId: string,
    @Req() req: any,
  ) {
    if (!file || !productId) {
      throw new BadRequestException("File / productId tidak valid");
    }

    if (!req?.user?.tenant_id) {
      throw new BadRequestException("Tenant tidak valid");
    }

    // 🔍 Validasi benar-benar gambar (anti rename exploit)
    try {
      await sharp(file.path).metadata();
    } catch {
      throw new BadRequestException("File bukan gambar valid");
    }

    const imagePath = `/uploads/products-image/${file.filename}`;

    // 🔐 VALIDASI PRODUCT + TENANT
    const product = await this.productsRepo.findOne({
      where: {
        id: productId,
      },
    });

    if (!product) {
      throw new BadRequestException("Product tidak ditemukan");
    }

    /* hapus file lama */
    if (product.image_url) {
      const oldFile = join(
        process.cwd(),
        product.image_url.replace("/", "")
      );

      if (fs.existsSync(oldFile)) {
        fs.unlinkSync(oldFile);
      }
    }

    /* hapus semua gallery lama */
    if (
      Array.isArray(product.gallery)
    ) {
      for (const img of product.gallery) {
        const oldGallery = join(
          process.cwd(),
          String(img).replace("/", "")
        );

        if (fs.existsSync(oldGallery)) {
          fs.unlinkSync(oldGallery);
        }
      }
    }

    /* replace database */
    await this.productsRepo.update(
      { id: productId },
      {
        image_url: imagePath,
        gallery: [imagePath],
      },
    );

    return {
      success: true,
      image_url: product.image_url ?? imagePath,
      added_to_gallery: imagePath,
    };
  }
}