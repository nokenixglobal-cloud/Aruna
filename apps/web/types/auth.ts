//======================================
// apps/web/types/auth.ts
//======================================

/**
 * ======================================
 * REGISTER
 * ======================================
 */

export interface RegisterFormData {
  nama: string;
  email: string;
  no_hp: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterPayload {
  nama: string;
  email: string;
  no_hp?: string;
  password: string;
}

export interface RegisterResponse {
  message?: string;
  user?: unknown;
}


/**
 * ======================================
 * LOGIN
 * ======================================
 */

export interface LoginFormData {
  identifier: string;
  password: string;
}

export interface LoginPayload {
  identifier: string;
  email?: string;
  password: string;
}


/**
 * ======================================
 * AUTH ROLE
 * ======================================
 */

export interface AuthRole {
  id?: string;

  name: string;

  scope_id?: string;

  scope?: string;

  scope_description?: string | null;

  level?: string;
}


/**
 * ======================================
 * AUTH USER
 * ======================================
 */

export interface AuthUser {
  id: string | number;

  email: string;

  nama?: string;

  no_hp?: string | null;

  /**
   * Semua role user.
   *
   * Contoh:
   *
   * [
   *   {
   *     name: "owner",
   *     scope: "company"
   *   }
   * ]
   */
  roles?: AuthRole[];

  /**
   * Role utama.
   *
   * Dipertahankan untuk kompatibilitas
   * dengan frontend lama.
   */
  role?: string;

  /**
   * Scope utama user.
   *
   * Nilai berasal dari database:
   *
   * public
   * system
   * tenant
   * company
   */
  scope?: string;

  /**
   * Semua scope yang dimiliki user.
   *
   * Contoh:
   * ["company", "tenant"]
   */
  scopes?: string[];

  type?: string;

  /**
   * Tenant
   */
  tenant_id?: string | null;

  tenantId?: string | null;

  /**
   * Company aktif user.
   */
  company_id?: string | null;

  company_uuid?: string | null;

  tenant_company_id?: string | number | null;

  /**
   * Status account / setup.
   */
  status_aktif?: boolean | number;

  status_setup?: string | boolean | null;

  has_paid?: boolean;

  is_approved?: boolean;

  /**
   * Profile.
   */
  avatar_url?: string | null;

  /**
   * Company.
   */
  company?: {
    id?: string | null;

    company_name?: string | null;

    company_type?: string | null;

    company_address?: string | null;

    company_email?: string | null;

    no_hp?: string | null;

    company_logo?: string | null;

    [key: string]: unknown;
  } | null;

  /**
   * Unit usaha.
   */
  units?: unknown[];

  /**
   * Kompatibilitas dengan
   * data tambahan dari backend.
   */
  [key: string]: unknown;
}


/**
 * ======================================
 * LOGIN RESPONSE
 * ======================================
 */

export interface LoginResponse {
  success: boolean;

  status: number;

  message?: string;

  token?: string;

  user?: AuthUser;
}


/**
 * ======================================
 * CURRENT USER RESPONSE
 * ======================================
 */

export interface CurrentUserResponse {
  user: AuthUser | null;
}


/**
 * ======================================
 * LOGOUT RESPONSE
 * ======================================
 */

export interface LogoutResponse {
  message?: string;
}