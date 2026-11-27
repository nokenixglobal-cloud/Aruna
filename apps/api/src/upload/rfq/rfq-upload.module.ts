import { Module } from "@nestjs/common";
import { RfqUploadService } from "./rfq-upload.service";
import { RfqS3UploadInterceptor } from "./rfq-s3-upload.interceptor";

@Module({
  providers: [RfqUploadService, RfqS3UploadInterceptor],
  exports: [RfqUploadService, RfqS3UploadInterceptor],
})
export class RfqUploadModule {}
