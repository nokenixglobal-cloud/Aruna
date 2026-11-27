import { PartialType } from "@nestjs/mapped-types";
import { SaveMarketplaceHeroBannerDto } from "./save-marketplace-hero-banner.dto";

export class UpdateMarketplaceHeroBannerDto extends PartialType(SaveMarketplaceHeroBannerDto) {}
