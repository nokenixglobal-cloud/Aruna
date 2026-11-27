import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { AdminGuard } from "../../guards/admin.guard";
import { MarketplaceHeroBannersService } from "./marketplace-hero-banners.service";
import { SaveMarketplaceHeroBannerDto } from "./dto/save-marketplace-hero-banner.dto";
import { UpdateMarketplaceHeroBannerDto } from "./dto/update-marketplace-hero-banner.dto";

interface AdminRequest extends Request { user?: { id?: string } }

@Controller("system/marketplace/hero-banners")
@UseGuards(AdminGuard)
export class MarketplaceHeroBannersController {
  constructor(private readonly service: MarketplaceHeroBannersService) {}
  @Get() findAll() { return this.service.findAll(); }
  @Post() create(@Body() dto: SaveMarketplaceHeroBannerDto, @Req() req: AdminRequest) { return this.service.create(dto, req.user); }
  @Put(":id") update(@Param("id", new ParseUUIDPipe()) id: string, @Body() dto: UpdateMarketplaceHeroBannerDto) { return this.service.update(id, dto); }
  @Patch(":id/active") setActive(@Param("id", new ParseUUIDPipe()) id: string, @Body("is_active") isActive: boolean) { return this.service.setActive(id, isActive); }
  @Delete(":id") remove(@Param("id", new ParseUUIDPipe()) id: string) { return this.service.remove(id); }
}
