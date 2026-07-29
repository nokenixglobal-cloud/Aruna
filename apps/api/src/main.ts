//==============================
// D:\aruna\apps\api\src\main.ts
//==============================

import * as path from "path";
import * as dotenv from "dotenv";
import * as fs from "fs";

dotenv.config({
  path: path.resolve(__dirname, "..", ".env"),
});

import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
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

      "/api/admin/settings/pricing",
      "/api/tenant",
      "/api/upload/product-image",
      "/api/admin/waiting-approvals",
      "/api/events/public",
      "/api/events/detail", 
      "/api/sales/voucher",
    ];

    if (openPaths.some(p => req.path.startsWith(p))) {
      return true; // 🔓 login TIDAK dicegat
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
    },
  );

  // ============================================================
  // COOKIE PARSER (WAJIB UNTUK jwt-admin & jwt-user)
  // ============================================================
  server.use(cookieParser());
  app.use(cookieParser());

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
  const uploadsPath = path.join(__dirname, "..", "uploads");

  if (fs.existsSync(uploadsPath)) {
    server.use("/uploads", express.static(uploadsPath));
    console.log("📂 Static uploads served from:", uploadsPath);
  } else {
    console.warn("⚠️ Uploads folder not found:", uploadsPath);
  }

  // ============================================================
  // GLOBAL PREFIX (HINDARI DOUBLE /api)
  // ============================================================
  app.setGlobalPrefix("api");

  // ============================================================
  // START SERVER
  // ============================================================
  const PORT = Number(process.env.PORT || 4000);

  await app.listen(PORT, "0.0.0.0");

  console.log("===================================================");
  console.log("🚀 API RUNNING — AUTH + VALIDATION + ROLE READY");
  console.log(`📌 LOCAL : http://localhost:${PORT}/api`);
  console.log(`📌 DOMAIN: http://aruna.test:${PORT}/api`);
  console.log("===================================================");
}

bootstrap();
