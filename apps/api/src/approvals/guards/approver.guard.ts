//=========================================================
// D:\aruna\apps\api\src\approvals\guards\approver.guard.ts
//=========================================================

import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class ApproverGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();

    // WAJIB LOGIN
    if (!req.user) {
      throw new ForbiddenException('User tidak ditemukan');
    }

    // IZINKAN SEMUA GET (LIST & DETAIL)
    if (req.method === 'GET') {
      return true;
    }

    // APPROVER GUARD HANYA CEK LOGIN
    // POLICY & ROLE CHECK DILAKUKAN DI ApprovalService.approve()
    return true;
  }
}