//==============================
// apps\api\src\main.ts
//==============================

import * as path from "path";
import * as dotenv from "dotenv";

dotenv.config({
  path: path.resolve(__dirname, "..", ".env"),
});

import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { TenantMenuGuard } from "./core/authz/tenant-menu.guard";
import { UploadService } from "./upload/company-logo/upload.service";
import express from "express";
import cookieParser from "cookie-parser";
import { ExpressAdapter } from "@nestjs/platform-express";
import { AuthGuard } from "@nestjs/passport";
import {
  ExecutionContext,
  Injectable,
  ValidationPipe,
} from "@nestjs/common";

// ============================================================
// CONDITIONAL AUTH GUARD
// - Tetap global
// - Login endpoint DIBEBASKAN
// ============================================================
@Injectable()
class GlobalAuthGuard extends AuthGuard(["jwt-admin", "jwt-user"]) {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();

    const openPaths = [
      "/api/auth/user/me",
      "/api/auth/admin/login",
      "/api/auth/admin/logout",
      "/api/auth/login",
      "/api/auth/register",

      "/api/auth/user/login",
      "/api/auth/user/register",
      "/api/auth/user/logout",      
      "/api/auth/user/request-password-reset",
      "/api/auth/user/set-password",

      "/api/products/public",
      "/api/assembled-products/public",
      "/api/marketplace/product-recommendation",
      "/api/admin/settings/pricing",
      "/api/tenant",
      "/api/upload/product-image",
      "/api/admin/waiting-approvals",
      "/api/events/public",
      "/api/events/detail", 

      "/api/public/system/sponsors",
      "/api/public/system/supporters",
      "/api/public/system/marketplace/header-announcements",
      "/api/public/system/marketplace/hero-banners",

      "/api/sales/voucher",
      "/api/company/accounting/public/cash-accounts",
      "/api/company/accounting/public/payment-methods",      
    ];

    const isPublicCompanyGet =
      req.method === "GET" &&
      req.path === "/api/system/company";

    if (
      isPublicCompanyGet ||
      openPaths.some(p => req.path.startsWith(p))
    ) {
      return true;
    }

    return super.canActivate(context);
  }
}

async function bootstrap() {
  // ============================================================
  // FORCE EXPRESS (WAJIB UNTUK COOKIE + STATIC FILE)
  // ============================================================
  const server = express();

  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(server),
    {
      bufferLogs: true,
      bodyParser: false,
    },
  );

  // ============================================================
  // COOKIE PARSER (WAJIB UNTUK jwt-admin & jwt-user)
  // ============================================================
  server.use(cookieParser());
  app.use(cookieParser());

  // Keep the normal JSON limit small and allow a larger payload only for the
  // authenticated attendance selfie submitted as a Base64 data URL.
  const standardJsonParser = express.json({ limit: "100kb" });
  const attendanceJsonParser = express.json({ limit: "1mb" });
  server.use((req, res, next) => {
    const isAttendanceProof = /^\/api\/company-hrd\/absensi\/check-(?:in|out)\/?$/.test(req.path);
    (isAttendanceProof ? attendanceJsonParser : standardJsonParser)(req, res, next);
  });
  server.use(express.urlencoded({ extended: true, limit: "100kb" }));

  // ============================================================
  // CORS — COOKIE + AUTH CROSS DOMAIN
  // ============================================================
  const allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://aruna.test",
    "http://aruna.test:3000",
    "http://aruna.test:3001",
  ];

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
    exposedHeaders: ["Set-Cookie"],
  });

  // ============================================================
  // GLOBAL GUARDS (AUTH ADMIN & USER)
  // ============================================================
  app.useGlobalGuards(
    new GlobalAuthGuard(),
    app.get(TenantMenuGuard),
  );

  // ============================================================
  // ✅ GLOBAL VALIDATION PIPE (DITAMBAHKAN — TANPA MERUSAK FLOW)
  // ============================================================
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true, // ⬅️ INI KUNCI UTAMA
      },
    }),
  );

  // ============================================================
  // STATIC UPLOADS (ANTI SALAH PATH)
  // ============================================================
  // Uploaded media is served from S3. Missing objects never fall through to
  // the legacy local uploads directory.
  const uploadService = app.get(UploadService);
  const s3UploadPrefixes = [
    { segments: ["company-logo"], folder: "company-logo" },
    { segments: ["company-legalitas"], folder: "company-legalitas" },
    { segments: ["cash-account"], folder: "cash-account" },
    { segments: ["assets-company"], folder: "assets-company" },
    { segments: ["assets-document"], folder: "assets-document" },
    { segments: ["assets-foto"], folder: "assets-foto" },
    { segments: ["assets-serah-terima-document"], folder: "assets-serah-terima-document" },
    { segments: ["assets-serah-terima-foto"], folder: "assets-serah-terima-foto" },
    { segments: ["anggota-documents"], folder: "anggota-documents" },
    { segments: ["products-image"], folder: "products-image" },
    { segments: ["products-video"], folder: "products-video" },
    { segments: ["products-assembled"], folder: "products-assembled" },
    { segments: ["documents-supplier"], folder: "documents-supplier" },
    { segments: ["sponsor-logo"], folder: "sponsor-logo" },
    { segments: ["supporter-logo"], folder: "supporter-logo" },
    { segments: ["logo-unit"], folder: "logo-unit" },
    { segments: ["unit-logo"], folder: "unit-logo" },
    { segments: ["unit-banner"], folder: "unit-banner" },
    { segments: ["foto-user"], folder: "foto-user" },
    { segments: ["avatars"], folder: "avatars" },
    { segments: ["tenants-logo"], folder: "tenants-logo" },
    { segments: ["logo-banks"], folder: "logo-banks" },
    { segments: ["system-accounts"], folder: "system-accounts" },
    { segments: ["system", "branding"], folder: "system/branding" },
    { segments: ["verification"], folder: "verification" },
    { segments: ["rfq"], folder: "rfq" },
    { segments: ["population"], folder: "population" },
    { segments: ["event-banner"], folder: "event-banner" },
    { segments: ["marketplace-banners"], folder: "marketplace-banners" },
    { segments: ["templates"], folder: "templates" },
    { segments: ["company-documents"], folder: "company-documents" },
    { segments: ["transaction-documents"], folder: "transaction-documents" },
  ];
  server.use("/uploads", async (req, res, next) => {
    if (req.method !== "GET") return next();

    const pathSegments = req.path.split("/").filter(Boolean);
    const matchedPrefix = s3UploadPrefixes.find(({ segments }) =>
      segments.every((segment, index) => pathSegments[index] === segment),
    );
    if (!matchedPrefix) return next();

    const objectSegments = pathSegments.slice(matchedPrefix.segments.length);
    let objectFolder = matchedPrefix.folder;
    let objectFilename: string;
    if (matchedPrefix.folder === "population") {
      if (
        objectSegments.length !== 2 ||
        !["documents", "gallery", "images", "videos"].includes(objectSegments[0])
      ) return res.sendStatus(404);
      objectFolder = `population/${objectSegments[0]}`;
      objectFilename = objectSegments[1];
    } else if (matchedPrefix.folder === "verification" || matchedPrefix.folder === "rfq") {
      if (
        objectSegments.length !== 2 ||
        !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(objectSegments[0])
      ) return res.sendStatus(404);
      objectFolder = `${matchedPrefix.folder}/${objectSegments[0]}`;
      objectFilename = objectSegments[1];
    } else if (matchedPrefix.folder === "company-documents") {
      if (objectSegments.length !== 2 || !/^\d+$/.test(objectSegments[0])) return res.sendStatus(404);
      objectFolder = `company-documents/${objectSegments[0]}`;
      objectFilename = objectSegments[1];
    } else {
      if (objectSegments.length !== 1) return res.sendStatus(404);
      objectFilename = objectSegments[0];
    }

    try {
      const object = await uploadService.getUploadObject(
        objectFolder,
        objectFilename,
        matchedPrefix.folder === "products-video" && typeof req.headers.range === "string"
          ? req.headers.range
          : undefined,
      );
      if (!object?.Body) return res.sendStatus(404);

      if (matchedPrefix.folder === "products-video") {
        res.setHeader("Accept-Ranges", "bytes");
        if (object.ContentRange) res.setHeader("Content-Range", object.ContentRange);
        res.status(object.ContentRange ? 206 : 200);
      }
      if (object.ContentType) res.setHeader("Content-Type", object.ContentType);
      if (object.ContentLength != null) {
        res.setHeader("Content-Length", object.ContentLength);
      }
      res.setHeader("Cache-Control", "private, max-age=300");
      res.setHeader("X-Content-Type-Options", "nosniff");
      (object.Body as NodeJS.ReadableStream).pipe(res);
    } catch (error) {
      next(error);
    }
  });

  // Do not mount express.static for uploads: unregistered S3-only keys must
  // never be served from local disk as a fallback.

  // ============================================================
  // GLOBAL PREFIX (HINDARI DOUBLE /api)
  // ============================================================
  app.setGlobalPrefix("api");

  // ============================================================
  // START SERVER
  // ============================================================
  const port = Number(process.env.PORT || 4000);
  await app.listen(port, "0.0.0.0");
  console.log(`API siap di http://localhost:${port}/api`);
}
bootstrap();
