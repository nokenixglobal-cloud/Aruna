//=========================================
// apps/api/src/database/database.module.ts
//=========================================

import { Global, Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DatabaseProvider } from "./database.provider";

@Global()
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "postgres",
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT || 5432),
      username: process.env.DB_USER || "postgres",
      password: process.env.DB_PASS,
      database: process.env.DB_NAME || "aruna_db",
      autoLoadEntities: true,
      entities: [__dirname + "/../**/*.entity.{ts,js}"],
      synchronize: false,
      logging: true,
      ssl:
        process.env.PGSSLMODE === "require"
          ? { rejectUnauthorized: false }
          : undefined,
    }),
  ],

  providers: [DatabaseProvider],

  exports: [TypeOrmModule, DatabaseProvider],
})
export class DatabaseModule {}