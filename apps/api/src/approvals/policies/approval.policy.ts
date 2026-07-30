//=================================================
// apps\api\src\approvals\policies\approval.policy.ts
//=================================================

export const APPROVAL_POLICY = {
  company_manpower: {
    approverRoles: [
      'owner',
      'tenant_admin',
    ],
  },

  jabatan: {
    approverRoles: [
      'owner',
      'tenant_admin',
    ],
  },

  struktur_posisi: {
    approverRoles: [
      'owner',
      'tenant_admin',
    ],
  },

  // ===== HRD MUTASI =====
  company_mutasi: {
    approverRoles: [
      'owner',
      'tenant_admin',
    ],
  },

  // ===== KOPERASI MUTASI =====
  anggota_mutasi: {
    approverRoles: [
      'owner',
      'tenant_admin',
    ],
  },

  // ===== EMPLOYEE REQUEST (LEMBUR / IZIN / CUTI) =====
  employee_request: {
    approverRoles: [
      'owner',
      'tenant_admin',
    ],
  },
};