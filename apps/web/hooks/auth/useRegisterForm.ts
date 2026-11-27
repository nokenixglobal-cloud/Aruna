//=======================================
// apps\web\hooks\auth\useRegisterForm.ts
//=======================================

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import { registerUser } from "@/lib/api/auth";
import {
  clearRegisterDraft,
  getRegisterDraft,
  saveRegisterDraft,
} from "@/lib/storage/register";

import type { RegisterFormData } from "@/types/auth";

const TERMS_STORAGE_KEY = "termsMeta";

type TermsMeta = {
  accepted?: boolean;
  confirmed?: boolean;
  confirmedAt?: string;
};

const INITIAL_FORM: RegisterFormData = {
  nama: "",
  email: "",
  no_hp: "",
  password: "",
  confirmPassword: "",
};

export function useRegisterForm() {
  const router = useRouter();

  const [form, setForm] = useState<RegisterFormData>(INITIAL_FORM);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = getRegisterDraft();

    if (saved) {
      setForm({
        ...INITIAL_FORM,
        ...saved,
      });
    }
  }, []);

  useEffect(() => {
    const raw = sessionStorage.getItem(TERMS_STORAGE_KEY);

    if (!raw) {
      setTermsAccepted(false);
      return;
    }

    try {
      const meta = JSON.parse(raw) as TermsMeta;

      setTermsAccepted(
        meta.accepted === true &&
          meta.confirmed === true
      );
    } catch {
      setTermsAccepted(false);
    }
  }, []);

  const handleChange = useCallback(
    (value: string | number, e?: ChangeEvent<HTMLInputElement>) => {
      const name = e?.target?.name;

      if (!name) return;

      setForm((previous) => {
        const updated = {
          ...previous,
          [name]: String(value),
        };

        saveRegisterDraft(updated);

        return updated;
      });

      if (error) {
        setError("");
      }
    },
    [error]
  );

  const goToUserTerms = useCallback(() => {
    router.push("/user-terms");
  }, [router]);

  const handleRegister = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      if (!termsAccepted) {
        goToUserTerms();
        return;
      }

      if (!form.nama.trim() || !form.email.trim() || !form.no_hp.trim() || !form.password || !form.confirmPassword) {
        setError("Semua data wajib diisi.");
        return;
      }

      if (form.nama.trim().length > 150 || form.email.trim().length > 150 || form.no_hp.trim().length > 50) {
        setError("Nama maksimal 150 karakter, email 150 karakter, dan nomor HP 50 karakter.");
        return;
      }

      if (form.password.length < 8) {
        setError("Password minimal 8 karakter.");
        return;
      }

      if (form.password !== form.confirmPassword) {
        setError("Password dan konfirmasi password tidak sama");
        return;
      }

      setLoading(true);
      setError("");

      try {
        await registerUser({
          nama: form.nama.trim(),
          email: form.email.trim(),
          no_hp: form.no_hp.trim(),
          password: form.password,
        });

        clearRegisterDraft();
        const requestedRedirect = typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirect")
          : null;
        const safeRedirect = requestedRedirect?.startsWith("/") && !requestedRedirect.startsWith("//")
          ? requestedRedirect
          : null;
        router.replace(safeRedirect
          ? `/login?redirect=${encodeURIComponent(safeRedirect)}&registered=1`
          : "/login?registered=1");
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat registrasi";

        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [
      form,
      termsAccepted,
      goToUserTerms,
      router,
    ]
  );

  return {
    form,
    termsAccepted,
    loading,
    error,
    handleChange,
    handleRegister,
    goToUserTerms,
  };
}
