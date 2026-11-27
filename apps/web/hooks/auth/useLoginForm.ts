//======================================
// apps/web/hooks/auth/useLoginForm.ts
//======================================

"use client";

import {
  useCallback,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { useRouter } from "next/navigation";

import {
  loginAdmin,
  loginUser,
} from "@/lib/api/auth";

import {
  getLoginRedirect,
  saveUserToken,
} from "@/lib/auth/login";

import type {
  LoginFormData,
  LoginPayload,
} from "@/types/auth";

const INITIAL_FORM: LoginFormData = {
  identifier: "",
  password: "",
};

export function useLoginForm() {
  const router = useRouter();

  const [form, setForm] =
    useState<LoginFormData>(INITIAL_FORM);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  // ============================================================
  // CHANGE
  // ============================================================

  const handleChange = useCallback(
    (
      value: string | number,
      e?: ChangeEvent<HTMLInputElement>,
    ) => {
      const name =
        e?.target?.name;

      if (!name) {
        return;
      }

      setForm((previous) => ({
        ...previous,
        [name]: String(value),
      }));

      setError("");
    },
    [],
  );

  // ============================================================
  // LOGIN
  // ============================================================

  const handleLogin = useCallback(
    async (
      e: FormEvent<HTMLFormElement>,
    ) => {
      e.preventDefault();

      if (loading) {
        return;
      }

      const identifier =
        form.identifier.trim();

      const password =
        form.password;

      if (
        !identifier ||
        !password
      ) {
        setError(
          "Email, nomor HP, nama akun, dan password wajib diisi.",
        );

        return;
      }

      setError("");
      setLoading(true);

      const payload: LoginPayload = {
        identifier,
        email: identifier,
        password,
      };

      try {
        // ========================================================
        // 1. COBA LOGIN ADMIN
        //
        // SUPER_ADMIN / DEVELOPER
        //
        // Admin login menggunakan email.
        // ========================================================

        const isEmail =
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            identifier,
          );

        if (isEmail) {
          const adminResult =
            await loginAdmin({
              email: identifier,
              identifier,
              password,
            });

          if (
            adminResult.success &&
            adminResult.user
          ) {
            const adminScope =
              String(
                adminResult.user.scope ?? "",
              )
                .trim()
                .toLowerCase();

            // ======================================================
            // SYSTEM ADMIN
            //
            // Session:
            // admin_token
            //
            // Guard:
            // jwt-admin
            // ======================================================

            if (
              adminScope === "system"
            ) {
              router.replace(
                "/admin/dashboard",
              );

              return;
            }
          }
        }

        // ========================================================
        // 2. LOGIN USER BIASA
        // ========================================================

        const result =
          await loginUser(
            payload,
          );

        if (!result.token) {
          throw new Error(
            "Token login tidak ditemukan.",
          );
        }

        if (!result.user) {
          throw new Error(
            "Data user tidak ditemukan.",
          );
        }

        // ========================================================
        // 3. SIMPAN TOKEN USER
        // ========================================================

        saveUserToken(
          result.token,
        );

        // ========================================================
        // 4. REDIRECT BERDASARKAN SCOPE
        // ========================================================

        const requestedRedirect = typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirect")
          : null;
        const safeRequestedRedirect = requestedRedirect?.startsWith("/") && !requestedRedirect.startsWith("//")
          ? requestedRedirect
          : null;
        const roleRedirect = getLoginRedirect(result.user);
        const isEmployeeStaffRedirect = roleRedirect === "/dashboard/employee";
        const redirectPath = isEmployeeStaffRedirect
          ? roleRedirect
          : safeRequestedRedirect ?? roleRedirect;

        router.replace(
          redirectPath,
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat login.";

        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [
      form.identifier,
      form.password,
      loading,
      router,
    ],
  );

  return {
    form,
    loading,
    error,
    handleChange,
    handleLogin,
  };
}
