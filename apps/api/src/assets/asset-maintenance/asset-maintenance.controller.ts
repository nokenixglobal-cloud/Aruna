import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { Request } from "express";
import { AssetMaintenanceService } from "./asset-maintenance.service";
import { CreateAssetMaintenanceDto } from "./dto/create-asset-maintenance.dto";
import { CompleteAssetMaintenanceDto } from "./dto/complete-asset-maintenance.dto";

@UseGuards(AuthGuard("jwt-user"))
@Controller("assets/maintenance")
export class AssetMaintenanceController {
  constructor(private readonly service: AssetMaintenanceService) {}

  private getContext(req: Request) {
    const user = (req as any).user;
    if (!user?.company_id) throw new BadRequestException("Company ID tidak valid");
    return { companyId: user.company_id as string, userId: user.id as string };
  }

  @Get()
  async findAll(@Req() req: Request) {
    const { companyId } = this.getContext(req);
    const rows = await this.service.findAll(companyId);
    return { success: true, total: rows.length, data: rows };
  }

  @Post()
  async create(@Body() dto: CreateAssetMaintenanceDto, @Req() req: Request) {
    const { companyId, userId } = this.getContext(req);
    const result = await this.service.create(dto, companyId, userId);
    return {
      success: true,
      data: {
        ...await this.service.findOne(result.row.id, companyId),
        approval_required: result.approval_required,
      },
    };
  }

  @Get(":id")
  async findOne(@Param("id") id: string, @Req() req: Request) {
    const { companyId } = this.getContext(req);
    return { success: true, data: await this.service.findOne(id, companyId) };
  }

  @Post(":id/start")
  async start(@Param("id") id: string, @Req() req: Request) {
    const { companyId } = this.getContext(req);
    return { success: true, data: await this.service.start(id, companyId) };
  }

  @Patch(":id/complete")
  async complete(@Param("id") id: string, @Body() dto: CompleteAssetMaintenanceDto, @Req() req: Request) {
    const { companyId, userId } = this.getContext(req);
    return { success: true, data: await this.service.complete(id, companyId, userId, dto) };
  }
}
