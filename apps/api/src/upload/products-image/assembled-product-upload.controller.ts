//=============================================================
// apps\api\src\upload\products-image\assembled-product-upload.controller.ts
//=============================================================

import {
  BadRequestException,
  Controller,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { AuthGuard } from '@nestjs/passport';
import { RequireTenantMenuRoute } from '../../core/authz/tenant-menu.decorator';
import sharp from 'sharp';

import { AssembledProductsService } from '../../modules/assembled-products/services/assembled-products.service';
import { ProductUploadService } from './product-upload.service';

/* ============================================================
   FILE TYPES
============================================================ */

const IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
];

const VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
];

/* ============================================================
   CONTROLLER
============================================================ */

@UseGuards(AuthGuard('jwt-user'))
@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/assembled-products')
@Controller('upload')
export class AssembledProductUploadController {
  constructor(
    private readonly assembledService: AssembledProductsService,
    private readonly uploadService: ProductUploadService,
  ) {}

  /* ==========================================================
     UPLOAD MULTIPLE IMAGE / VIDEO
  ========================================================== */

  @Post('assembled-product-images')
  @UseInterceptors(
    FilesInterceptor('files', 8, {
      storage: memoryStorage(),

      limits: {
        fileSize:
          5 * 1024 * 1024,
      },

      fileFilter: (
        _req,
        file,
        cb,
      ) => {
        const allowed =
          IMAGE_TYPES.includes(
            file.mimetype,
          ) ||
          VIDEO_TYPES.includes(
            file.mimetype,
          );

        if (!allowed) {
          return cb(
            new BadRequestException(
              'Format file tidak diizinkan. Gunakan PNG, JPG, JPEG, WEBP, MP4, WEBM, MOV, atau AVI.',
            ),
            false,
          );
        }

        cb(null, true);
      },
    }),
  )
  async upload(
    @UploadedFiles()
    files: Express.Multer.File[],

    @Query('assembledProductId')
    assembledProductId: string,

    @Req()
    req: any,
  ) {
    /* ========================================================
       BASIC VALIDATION
    ======================================================== */

    if (
      !files ||
      files.length === 0 ||
      !assembledProductId
    ) {
      throw new BadRequestException(
        'File / assembledProductId tidak valid',
      );
    }

    /* ========================================================
       FIND PRODUCT
    ======================================================== */

    const product =
      await this.assembledService.findEntityById(
        assembledProductId,
        req.user?.tenant_id,
      );

    if (!product) {
      await this.removeFiles(files);

      throw new BadRequestException(
        'Assembled product tidak ditemukan',
      );
    }

    /* ========================================================
       VALIDATE ALL FILES
    ======================================================== */

    for (const file of files) {
      const isImage =
        IMAGE_TYPES.includes(
          file.mimetype,
        );

      const isVideo =
        VIDEO_TYPES.includes(
          file.mimetype,
        );

      if (
        !isImage &&
        !isVideo
      ) {
        await this.removeFiles(
          files,
        );

        throw new BadRequestException(
          'Format file tidak diizinkan',
        );
      }

      /* ======================================================
         VALIDATE IMAGE CONTENT
         
         sharp hanya digunakan untuk gambar.
         ====================================================== */

      if (isImage) {
        try {
          await sharp(
            file.buffer,
          ).metadata();
        } catch {
          await this.removeFiles(
            files,
          );

          throw new BadRequestException(
            `File gambar tidak valid: ${file.originalname}`,
          );
        }
      }
    }

    /* ========================================================
       OLD FILES
       
       Gallery lama + image_url lama.
    ======================================================== */

    const oldGallery =
      Array.isArray(
        product.gallery,
      )
        ? product.gallery
        : [];

    const oldImage =
      product.image_url;

    const oldFiles = [
      ...oldGallery,

      ...(oldImage &&
      !oldGallery.includes(
        oldImage,
      )
        ? [oldImage]
        : []),
    ];

    /* ========================================================
       NEW FILE PATHS
    ======================================================== */

    const uploadedMedia = await this.uploadService.uploadAssembledMediaFiles(files);
    const newGallery = uploadedMedia.map((item) => item.url);

    /* ========================================================
       IMAGE URL
       
       Ambil gambar pertama dari file baru.
       Kalau tidak ada gambar, null.
    ======================================================== */

    const firstImageIndex =
      files.findIndex(
        (file) =>
          IMAGE_TYPES.includes(
            file.mimetype,
          ),
      );

    const newImageUrl =
      firstImageIndex >= 0
        ? newGallery[
            firstImageIndex
          ]
        : null;

    /* ========================================================
       REPLACE DATABASE VALUE
       
       Gallery lama DIGANTI seluruhnya.
    ======================================================== */

    product.gallery =
      newGallery;

    product.image_url =
      newImageUrl;

    /* ========================================================
       SAVE DATABASE
    ======================================================== */

    try {
      await this.assembledService[
        'repo'
      ].save(product);
    } catch (error) {
      await Promise.all(newGallery.map((url) => this.uploadService.deleteAssembledMediaByUrl(url)));

      throw error;
    }

    /* ========================================================
       DELETE OLD FILES
       
       Dilakukan setelah database berhasil.
    ======================================================== */

    await Promise.all(oldFiles.map((url) => this.uploadService.deleteAssembledMediaByUrl(url)));

    /* ========================================================
       RESPONSE
    ======================================================== */

    return {
      success: true,

      files: newGallery,

      image_url:
        newImageUrl,

      gallery:
        newGallery,

      count:
        newGallery.length,

      replaced:
        oldFiles.length > 0,
    };
  }

  /* ==========================================================
     REMOVE MULTIPLE FILES
  ========================================================== */

  private async removeFiles(
    files: Express.Multer.File[],
  ): Promise<void> {
    // Multer uses memory storage; no local temporary files need cleanup.
    void files;
  }
}

