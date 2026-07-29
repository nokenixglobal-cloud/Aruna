//==================================================
// D:\aruna\apps\api\src\database\database.module.ts
//==================================================

import { Module, Global } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

@Global()
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "postgres",
      host: "localhost",
      port: 5432,
      username: "postgres",
      password: "123456",
      database: "aruna_db",
      autoLoadEntities: true,
      entities: [__dirname + "/../**/*.entity.{ts,js}"],
      synchronize: false,
      logging: true,
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
