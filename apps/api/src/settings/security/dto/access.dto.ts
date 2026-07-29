//==========================================================
// D:\aruna\apps\api\src\settings\security\dto\access.dto.ts
//==========================================================

export class CreatePermissionDto {
  feature_key: string;  
  action: string;       
}

export class AssignPermissionDto {
  role_id: number;
  permission_id: number;
}

export class UnassignPermissionDto {
  role_id: number;
  permission_id: number;
}

export class GetRolePermissionsDto {
  role_id: number;
}
