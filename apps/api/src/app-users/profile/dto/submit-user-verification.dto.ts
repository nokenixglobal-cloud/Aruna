import { IsString, MaxLength, MinLength } from "class-validator";

export class SubmitUserVerificationDto {
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  ktp_photo_url!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(500)
  selfie_photo_url!: string;
}
