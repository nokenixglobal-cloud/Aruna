// ======================================
// apps/web/lib/api/auth.ts
// ======================================

import type {
  CurrentUserResponse,
  LoginPayload,
  LoginResponse,
  LogoutResponse,
  RegisterPayload,
  RegisterResponse,
} from "@/types/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

type ApiResponse = Record<string, unknown>;

function getMessage(
  data: ApiResponse,
  fallback: string
): string {
  const message = data.message;

  return typeof message === "string"
    ? message
    : fallback;
}

async function parseResponse(
  response: Response
): Promise<ApiResponse> {
  try {
    const data: unknown = await response.json();

    if (
      data !== null &&
      typeof data === "object" &&
      !Array.isArray(data)
    ) {
      return data as ApiResponse;
    }

    return {};
  } catch {
    return {};
  }
}

function isObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

/**
 * ======================================
 * REQUEST PASSWORD RESET
 * POST /auth/user/request-password-reset
 * ======================================
 */

export async function requestPasswordReset(
  email: string
): Promise<{ message: string }> {
  const response = await fetch(
    `${API_URL}/auth/user/request-password-reset`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    }
  );

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(
      getMessage(data, "Permintaan tautan gagal.")
    );
  }

  return {
    message: getMessage(
      data,
      "Jika email terdaftar, tautan pengaturan password akan dikirim."
    ),
  };
}

/**
 * ======================================
 * SET USER PASSWORD
 * POST /auth/user/set-password
 * ======================================
 */

export async function setUserPassword(
  token: string,
  password: string
): Promise<{ message: string }> {
  const response = await fetch(
    `${API_URL}/auth/user/set-password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token,
        password,
      }),
    }
  );

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(
      getMessage(data, "Password gagal disimpan.")
    );
  }

  return {
    message: getMessage(
      data,
      "Password berhasil dibuat. Silakan masuk."
    ),
  };
}

/**
 * ======================================
 * REGISTER USER
 * POST /auth/register
 * ======================================
 */

export async function registerUser(
  payload: RegisterPayload
): Promise<RegisterResponse> {
  const response = await fetch(
    `${API_URL}/auth/register`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        nama: payload.nama,
        email: payload.email,
        no_hp: payload.no_hp || undefined,
        password: payload.password,
      }),
    }
  );

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(
      getMessage(data, "Registrasi gagal.")
    );
  }

  return {
    message:
      typeof data.message === "string"
        ? data.message
        : undefined,
    user: data.user,
  };
}

/**
 * ======================================
 * LOGIN ADMIN
 * POST /auth/admin/login
 * ======================================
 */

export async function loginAdmin(
  payload: LoginPayload
): Promise<LoginResponse> {
  const response = await fetch(
    `${API_URL}/auth/admin/login`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data = await parseResponse(response);

  if (!response.ok) {
    return {
      success: false,
      status: response.status,
      message: getMessage(
        data,
        "Login admin gagal."
      ),
    };
  }

  return {
    success: true,
    status: response.status,
    message:
      typeof data.message === "string"
        ? data.message
        : undefined,
    token:
      typeof data.token === "string"
        ? data.token
        : undefined,
    user: isObject(data.user)
      ? (data.user as LoginResponse["user"])
      : undefined,
  };
}

/**
 * ======================================
 * LOGIN USER
 * POST /auth/user/login
 * ======================================
 */

export async function loginUser(
  payload: LoginPayload
): Promise<LoginResponse> {
  const response = await fetch(
    `${API_URL}/auth/user/login`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(
      getMessage(data, "Login gagal.")
    );
  }

  return {
    success: true,
    status: response.status,
    message:
      typeof data.message === "string"
        ? data.message
        : undefined,
    token:
      typeof data.token === "string"
        ? data.token
        : undefined,
    user: isObject(data.user)
      ? (data.user as LoginResponse["user"])
      : undefined,
  };
}

/**
 * ======================================
 * CURRENT ADMIN
 * GET /auth/admin/me
 *
 * Mengambil identitas admin dari cookie
 * HttpOnly admin_token.
 *
 * Endpoint ini mengembalikan:
 * { user: req.user }
 * ======================================
 */

export interface CurrentAdminUser {
  id?: string | number;
  email?: string;
  province_id?: string | number | null;
  provinsi_id?: string | number | null;
  isSuperAdmin?: boolean;
  roles?: Array<{
    id?: string | number;
    name?: string;
    scope?: string;
    scope_id?: string | number;
    scope_description?: string;
    level?: string;
  }>;
  [key: string]: unknown;
}

export interface CurrentAdminResponse {
  user: CurrentAdminUser | null;
}

export async function getCurrentAdmin(): Promise<CurrentAdminResponse> {
  try {
    const response = await fetch(
      `${API_URL}/auth/admin/me`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      return { user: null };
    }

    const data = await parseResponse(response);

    if (!isObject(data.user)) {
      return { user: null };
    }

    const rawUser = data.user;

    const rawRoles = Array.isArray(rawUser.roles)
      ? rawUser.roles
      : [];

    const roles = rawRoles.filter(
      (role): role is Record<string, unknown> =>
        isObject(role)
    ).map((role) => ({
      id:
        typeof role.id === "string" ||
        typeof role.id === "number"
          ? role.id
          : undefined,
      name:
        typeof role.name === "string"
          ? role.name.toLowerCase()
          : undefined,
      scope:
        typeof role.scope === "string"
          ? role.scope.toLowerCase()
          : undefined,
      scope_id:
        typeof role.scope_id === "string" ||
        typeof role.scope_id === "number"
          ? role.scope_id
          : undefined,
      scope_description:
        typeof role.scope_description === "string"
          ? role.scope_description
          : undefined,
      level:
        typeof role.level === "string"
          ? role.level.toLowerCase()
          : undefined,
    }));

    const isSuperAdmin =
      rawUser.isSuperAdmin === true ||
      roles.some(
        (role) =>
          role.name === "super_admin" &&
          role.scope === "system" &&
          role.level === "super_admin"
      );

    return {
      user: {
        ...rawUser,
        roles,
        isSuperAdmin,
      } as CurrentAdminUser,
    };
  } catch {
    return { user: null };
  }
}

/**
 * ======================================
 * CURRENT USER
 * GET /auth/user/me
 * ======================================
 */

export async function getCurrentUser(): Promise<CurrentUserResponse> {
  try {
    const response = await fetch(
      `${API_URL}/auth/user/me`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return { user: null };
    }

    const data = await parseResponse(response);

    if (!isObject(data.user)) {
      return { user: null };
    }

    return {
      user: data.user as CurrentUserResponse["user"],
    };
  } catch {
    return { user: null };
  }
}

/**
 * ======================================
 * LOGOUT USER
 * POST /auth/user/logout
 * ======================================
 */

export async function logoutUser(): Promise<LogoutResponse> {
  const response = await fetch(
    `${API_URL}/auth/user/logout`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(
      getMessage(data, "Logout gagal.")
    );
  }

  return {
    message:
      typeof data.message === "string"
        ? data.message
        : undefined,
  };
}
