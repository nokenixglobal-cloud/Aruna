//=========================================================================
// apps/api/src/upload/products-image/product-upload.controller.ts
//=========================================================================

import {
  BadRequestException,
  Controller,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  Query,
  Req,
} from "@nestjs/common";

import { FilesInterceptor } from "@nestjs/platform-express";
import { AuthGuard } from "@nestjs/passport";
import { RequireTenantMenuRoute } from "../../core/authz/tenant-menu.decorator";

import sharp from "sharp";

import {
  productImageMulter,
  productVideoMulter,
} from "./product-upload.multer";

import { ProductUploadService } from "./product-upload.service";

import { ProductsRepository } from "../../productions/products/repositories/products.repository";

const IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
];

const VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

@UseGuards(AuthGuard("jwt-user"))
@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/products')
@Controller("upload")
export class ProductUploadController {
  constructor(
    private readonly productsRepo: ProductsRepository,
    private readonly uploadService: ProductUploadService,
  ) {}

  // =====================================================
  // COMMON FILE CLEANUP
  // =====================================================

  private cleanupFiles(
    files: Express.Multer.File[] = [],
  ): void {
    // Multer uses memory storage; no local temporary files need cleanup.
    void files;
  }

  // =====================================================
  // FIND PRODUCT
  // =====================================================

  private async findProduct(
    productId: string,
    files: Express.Multer.File[],
  ) {
    if (!productId) {
      this.cleanupFiles(files);

      throw new BadRequestException(
        "productId wajib",
      );
    }

    const product =
      await this.productsRepo.findOne({
        where: {
          id: productId,
        },
      });

    if (!product) {
      this.cleanupFiles(files);

      throw new BadRequestException(
        "Product tidak ditemukan",
      );
    }

    return product;
  }

  // =====================================================
  // VALIDATE PRODUCT SCOPE
  // =====================================================

  private validateProductScope(
    product: any,
    files: Express.Multer.File[],
  ): void {
    const isTenantScope =
      !!product.tenant_id &&
      !product.unit_uuid;

    const isUnitScope =
      !product.tenant_id &&
      !!product.unit_uuid;

    if (
      !isTenantScope &&
      !isUnitScope
    ) {
      this.cleanupFiles(files);

      throw new BadRequestException(
        "Scope product tidak valid",
      );
    }
  }

  // =====================================================
  // VALIDATE TENANT OWNERSHIP
  // =====================================================

  private validateTenantOwnership(
    product: any,
    req: any,
    files: Express.Multer.File[],
  ): void {
    const isTenantScope =
      !!product.tenant_id &&
      !product.unit_uuid;

    if (!isTenantScope) {
      return;
    }

    if (
      !req?.user?.tenant_id ||
      req.user.tenant_id !==
        product.tenant_id
    ) {
      this.cleanupFiles(files);

      throw new BadRequestException(
        "Product bukan milik tenant Anda",
      );
    }
  }

  // =====================================================
  // PRODUCT IMAGE
  // =====================================================

  @Post("product-image")
  @UseInterceptors(
    FilesInterceptor(
      "file",
      10,
      {
        storage:
          productImageMulter().storage,

        limits: {
          fileSize:
            5 * 1024 * 1024,
        },

        fileFilter: (
          _req,
          file,
          cb,
        ) => {
          if (
            !IMAGE_TYPES.includes(
              file.mimetype,
            )
          ) {
            return cb(
              new BadRequestException(
                "Format file gambar tidak diizinkan",
              ),
              false,
            );
          }

          cb(null, true);
        },
      },
    ),
  )
  async uploadImages(
    @UploadedFiles()
    files: Express.Multer.File[],

    @Query("productId")
    productId: string,

    @Req()
    req: any,
  ) {
    if (
      !files?.length ||
      !productId
    ) {
      this.cleanupFiles(files);

      throw new BadRequestException(
        "File / productId tidak valid",
      );
    }

    const product =
      await this.findProduct(
        productId,
        files,
      );

    this.validateProductScope(
      product,
      files,
    );

    this.validateTenantOwnership(
      product,
      req,
      files,
    );

    // =====================================================
    // VALIDASI IMAGE DENGAN SHARP
    // =====================================================

    try {
      for (const file of files) {
        const metadata =
          await sharp(
            file.buffer,
          ).metadata();

        if (!metadata.format) {
          throw new Error(
            "Invalid image",
          );
        }
      }
    } catch {
      this.cleanupFiles(files);

      throw new BadRequestException(
        "Salah satu file bukan gambar valid",
      );
    }

    // =====================================================
    // GENERATE IMAGE PATH
    // =====================================================

    const uploadedImages = await this.uploadService.uploadImages(files);
    const imagePaths = uploadedImages.map((image) => image.url);

    // =====================================================
    // IMAGE PERTAMA = COVER
    // SEMUA IMAGE = GALLERY
    // =====================================================

    const coverImage =
      imagePaths[0];

    try {
      await this.productsRepo.update(
        { id: productId },
        { image_url: coverImage, gallery: imagePaths },
      );
    } catch (error) {
      await Promise.all(imagePaths.map((url) => this.uploadService.deleteImageByUrl(url)));
      throw error;
    }

    const oldImages = [
      ...(product.image_url ? [String(product.image_url)] : []),
      ...(Array.isArray(product.gallery) ? product.gallery.map(String) : []),
    ];
    await Promise.all(oldImages.map((url) => this.uploadService.deleteImageByUrl(url)));

    return {
      success: true,

      image_url:
        coverImage,

      gallery:
        imagePaths,

      added_to_gallery:
        imagePaths,

      count:
        imagePaths.length,
    };
  }

  // =====================================================
  // PRODUCT VIDEO
  // =====================================================

  @Post("product-video")
  @UseInterceptors(
    FilesInterceptor(
      "file",
      1,
      {
        storage:
          productVideoMulter().storage,

        limits: {
          fileSize:
            50 * 1024 * 1024,
        },

        fileFilter: (
          _req,
          file,
          cb,
        ) => {
          if (
            !VIDEO_TYPES.includes(
              file.mimetype,
            )
          ) {
            return cb(
              new BadRequestException(
                "Format video tidak diizinkan. Gunakan MP4, WEBM, atau MOV.",
              ),
              false,
            );
          }

          cb(null, true);
        },
      },
    ),
  )
  async uploadVideo(
    @UploadedFiles()
    files: Express.Multer.File[],

    @Query("productId")
    productId: string,

    @Req()
    req: any,
  ) {
    if (
      !files?.length ||
      !productId
    ) {
      this.cleanupFiles(files);

      throw new BadRequestException(
        "File video / productId tidak valid",
      );
    }

    if (files.length > 1) {
      this.cleanupFiles(files);

      throw new BadRequestException(
        "Hanya satu video yang diperbolehkan",
      );
    }

    const product =
      await this.findProduct(
        productId,
        files,
      );

    this.validateProductScope(
      product,
      files,
    );

    this.validateTenantOwnership(
      product,
      req,
      files,
    );

    const file =
      files[0];

    // =====================================================
    // VALIDASI MIME
    // =====================================================

    if (
      !VIDEO_TYPES.includes(
        file.mimetype,
      )
    ) {
      this.cleanupFiles(files);

      throw new BadRequestException(
        "Format video tidak diizinkan",
      );
    }

    // =====================================================
    // GENERATE VIDEO URL
    // =====================================================

    const uploadedVideo = await this.uploadService.uploadVideo(file);
    const videoUrl = uploadedVideo.url;

    // =====================================================
    // UPDATE PRODUCT
    // =====================================================

    try {
      await this.productsRepo.update({ id: productId }, { video_url: videoUrl });
    } catch (error) {
      await this.uploadService.deleteVideoByUrl(videoUrl);
      throw error;
    }

    if (product.video_url) {
      await this.uploadService.deleteVideoByUrl(product.video_url);
    }

    // =====================================================
    // RESPONSE
    // =====================================================

    return {
      success: true,

      video_url:
        videoUrl,

      url:
        videoUrl,

      file: {
        originalname:
          file.originalname,

        filename: uploadedVideo.filename,

        mimetype:
          file.mimetype,

        size:
          file.size,
      },
    };
  }
}
