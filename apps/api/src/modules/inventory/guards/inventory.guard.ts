//==================================================================
// D:\aruna\apps\api\src\modules\inventory\guards\inventory.guard.ts
//==================================================================

import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';

@Injectable()
export class InventoryGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const user = req.user;

    if (!user) throw new ForbiddenException('Unauthorized');

    // role: seller | company | admin
    if (!['seller', 'company', 'admin'].includes(user.role)) {
      throw new ForbiddenException('Access denied');
    }

    return true;
  }
}
