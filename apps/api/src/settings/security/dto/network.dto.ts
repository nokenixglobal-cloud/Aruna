//===========================================================
// D:\aruna\apps\api\src\settings\security\dto\network.dto.ts
//===========================================================

export class CreateIPDto {
  ip_range: string;    // IP atau CIDR
}

export class DeleteIPDto {
  id: number;
}

export class CheckIPDto {
  ip: string;          // IP user yang dicek
}
