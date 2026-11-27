//===============================================================
// apps\web\app\dashboard\[contextUuid]\pengaturan\identitas-tenant\index.ts
//===============================================================

export { default as TenantIdentityPage } from "./components/TenantIdentityPage";
export { useTenantIdentity } from "./hooks/useTenantIdentity";
export * from "./types/tenantIdentity.types";
export * as tenantIdentityService from "./services/tenantIdentityService";