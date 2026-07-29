//===============================================
// src/guards/approver.guard.ts (FIXED)
//===============================================
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

@Injectable()
export class ApproverGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const user = req.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // IZINKAN SEMUA GET (LIST, DETAIL)
    if (req.method === 'GET') {
      return true;
    }

    // ✅ AMBIL SEMUA ROLE USER
    const roleNames = Array.isArray(user.roles)
      ? user.roles.map((r: any) => String(r.name).toLowerCase())
      : [];

    // ✅ CEK APAKAH DIA OWNER
    const isOwner = roleNames.includes('owner');

    if (!isOwner) {
      throw new ForbiddenException(
        'Anda tidak memiliki hak untuk melakukan approval',
      );
    }

    return true;
  }
}