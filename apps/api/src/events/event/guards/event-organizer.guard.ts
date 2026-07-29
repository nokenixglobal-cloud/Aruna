//===============================================================
// D:\aruna\apps\api\src\events\event\guards\event-owner.guard.ts
//===============================================================

import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from "@nestjs/common";

@Injectable()
export class EventOrganizerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const event = request.event; // pastikan event sudah di-attach dari service/interceptor

    if (!user || !event) throw new ForbiddenException("Access denied");

    const isOwner =
      event.organizer_user_id === user.id ||
      event.organizer_company_id === user.company_id;

    if (!isOwner) throw new ForbiddenException("Only organizer can modify this event");

    return true;
  }
}
