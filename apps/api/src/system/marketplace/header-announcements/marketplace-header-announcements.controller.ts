import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { AdminGuard } from "../../guards/admin.guard";
import { MarketplaceHeaderAnnouncementsService } from "./marketplace-header-announcements.service";
import { SaveMarketplaceHeaderAnnouncementDto } from "./dto/save-marketplace-header-announcement.dto";
import { UpdateMarketplaceHeaderAnnouncementDto } from "./dto/update-marketplace-header-announcement.dto";

interface AdminRequest extends Request { user?: { id?: string } }

@Controller("system/marketplace/header-announcements")
@UseGuards(AdminGuard)
export class MarketplaceHeaderAnnouncementsController {
  constructor(private readonly service: MarketplaceHeaderAnnouncementsService) {}

  @Get()
  findAll() { return this.service.findAll(); }

  @Post()
  create(@Body() dto: SaveMarketplaceHeaderAnnouncementDto, @Req() req: AdminRequest) {
    return this.service.create(dto, req.user);
  }

  @Put(":id")
  update(@Param("id", new ParseUUIDPipe()) id: string, @Body() dto: UpdateMarketplaceHeaderAnnouncementDto) {
    return this.service.update(id, dto);
  }

  @Patch(":id/active")
  setActive(@Param("id", new ParseUUIDPipe()) id: string, @Body("is_active") isActive: boolean) {
    return this.service.setActive(id, isActive);
  }

  @Delete(":id")
  remove(@Param("id", new ParseUUIDPipe()) id: string) { return this.service.remove(id); }
}
