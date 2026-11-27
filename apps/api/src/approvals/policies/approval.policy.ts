//=================================================
// apps\api\src\approvals\policies\approval.policy.ts
//=================================================

export const APPROVAL_POLICY = {

  setup_draft: {
    approverRoles: [
      'super_admin',
    ],
  },

  setup_draft_verification: {
    approverRoles: [
      'super_admin',
    ],
  },

  tenant_onboarding_request: {
    approverRoles: [
      'super_admin',
    ],
  },

};
