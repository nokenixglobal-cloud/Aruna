//===================================================
// ARUNA : apps/api/src/config/typeorm.config.ts
//===================================================

import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import 'dotenv/config';

export const typeOrmConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: '123456',
  database: 'aruna_db',
  autoLoadEntities: true,
  synchronize: false, // penting! jangan true karena database sudah ada
};
