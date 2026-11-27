//=================================================
// apps\api\src\company-hrd\team\team.controller.ts
//=================================================

import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Param,
  Body,
  Req,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

import { TeamService } from './team.service';

function isValidPermissionConfig(value: any): boolean {
  if (Array.isArray(value)) return true;
  if (!value || typeof value !== 'object') return false;
  if (value.company !== undefined && !Array.isArray(value.company)) return false;
  if (value.units !== undefined && !Array.isArray(value.units)) return false;
  return (value.units ?? []).every((unit: any) =>
    typeof unit?.unit_id === 'string' && Array.isArray(unit?.permission_keys),
  );
}

@Controller('company-hrd/team')
export class TeamController {
  constructor(
    private readonly service: TeamService,
  ) {}

  /* ============================================================
     HELPER
  ============================================================ */

  private extractCompanyId(
    req: any,
  ): string {
    const companyId =
      req.user?.company?.id ??
      req.user?.company_id;

    if (!companyId) {
      throw new ForbiddenException(
        'Company tidak ditemukan',
      );
    }

    return String(companyId);
  }

  /* ============================================================
     LIST TEAM ACCESS
  ============================================================ */

  @Get('access')
  async listAccess(
    @Req() req: any,
  ) {
    const companyId =
      this.extractCompanyId(req);

    return this.service.listAccess(
      companyId,
    );
  }

  @Get('access/requests/:requestId')
  async getAccessRequest(
    @Req() req: any,
    @Param('requestId') requestId: string,
  ) {
    return this.service.getAccessRequest(
      this.extractCompanyId(req),
      requestId,
    );
  }

  /* ============================================================
     GET COMPANY MENUS
  ============================================================ */

  @Get('access/menus/company')
  async getCompanyMenus(
    @Req() req: any,
  ) {
    const companyId =
      this.extractCompanyId(req);

    return this.service.getCompanyMenus(
      companyId,
    );
  }

  /* ============================================================
     GET COMPANY ROLES
  ============================================================ */

  @Get('access/roles/company')
  async getCompanyRoles(
    @Req() req: any,
  ) {
    const companyId =
      this.extractCompanyId(req);

    return this.service.getCompanyRoles(
      companyId,
    );
  }

  /* ============================================================
     GET UNIT MENUS
  ============================================================ */

  @Get('access/menus/unit/:unitId')
  async getUnitMenus(
    @Req() req: any,
    @Param('unitId') unitId: string,
  ) {
    const companyId =
      this.extractCompanyId(req);

    if (!unitId) {
      throw new BadRequestException(
        'Unit ID tidak valid',
      );
    }

    return this.service.getUnitMenus(
      companyId,
      unitId,
    );
  }

  /* ============================================================
     CREATE TEAM ACCESS

     Team Access TIDAK membuat akun.

     Akun dan password dibuat oleh proses
     approval Manpower.

     Payload:

     {
       manpower_id,
       jabatan_id,
       company_role_id,
       permissions
     }
  ============================================================ */

  @Post('access')
  async createAccess(
    @Req() req: any,
    @Body() body: any,
  ) {
    const companyId =
      this.extractCompanyId(req);

    if (!body) {
      throw new BadRequestException(
        'Payload tidak valid',
      );
    }

    if (!body.manpower_id) {
      throw new BadRequestException(
        'Manpower wajib dipilih',
      );
    }

    if (!body.jabatan_id) {
      throw new BadRequestException(
        'Jabatan wajib dipilih',
      );
    }

    if (!body.company_role_id) {
      throw new BadRequestException(
        'Role Company wajib dipilih',
      );
    }

    if (!isValidPermissionConfig(body.permissions)) {
      throw new BadRequestException('Format izin menu tidak valid');
    }

    return this.service.createAccess(
      companyId,
      String(req.user?.id ?? ''),
      {
        ...body,

        company_role_id:
          String(
            body.company_role_id,
          ).trim(),
      },
    );
  }

  /* ============================================================
     UPDATE TEAM ACCESS
  ============================================================ */

  @Patch('access/:manpowerId')
  async updateAccess(
    @Req() req: any,
    @Param('manpowerId')
    manpowerId: string,
    @Body() body: any,
  ) {
    const companyId =
      this.extractCompanyId(req);

    if (!manpowerId) {
      throw new BadRequestException(
        'Manpower ID tidak valid',
      );
    }

    if (!body) {
      throw new BadRequestException(
        'Payload tidak valid',
      );
    }

    if (
      body.company_role_id !==
        undefined &&
      !String(
        body.company_role_id,
      ).trim()
    ) {
      throw new BadRequestException(
        'Role Company tidak valid',
      );
    }

    if (body.permissions !== undefined && !isValidPermissionConfig(body.permissions)) {
      throw new BadRequestException('Format izin menu tidak valid');
    }

    return this.service.updateAccess(
      companyId,
      manpowerId,
      String(req.user?.id ?? ''),
      {
        ...body,

        ...(body.company_role_id !==
          undefined
          ? {
              company_role_id:
                String(
                  body.company_role_id,
                ).trim(),
            }
          : {}),
      },
    );
  }

  /* ============================================================
     REVOKE TEAM ACCESS
  ============================================================ */

  @Delete('access/:userId')
  async revokeAccess(
    @Req() req: any,
    @Param('userId') userId: string,
  ) {
    const companyId =
      this.extractCompanyId(req);

    if (!userId) {
      throw new BadRequestException(
        'User ID tidak valid',
      );
    }

    return this.service.revokeAccess(
      companyId,
      userId,
    );
  }

  /* ============================================================
     TOGGLE ACTIVE
  ============================================================ */

  @Patch('access/:userId/toggle')
  async toggleAccess(
    @Req() req: any,
    @Param('userId') userId: string,
  ) {
    const companyId =
      this.extractCompanyId(req);

    if (!userId) {
      throw new BadRequestException(
        'User ID tidak valid',
      );
    }

    return this.service.toggleAccess(
      companyId,
      userId,
    );
  }
}
