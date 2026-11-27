import { Global, Module } from "@nestjs/common";
import { S3ObjectStorageService } from "./s3-object-storage.service";

@Global()
@Module({
  providers: [S3ObjectStorageService],
  exports: [S3ObjectStorageService],
})
export class S3ObjectStorageModule {}
