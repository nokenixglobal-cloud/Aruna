//==========================================
// apps\web\app\(auth)\set-password\page.tsx
//==========================================

"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import TextInput from "@/components/ui/forms/TextInput";
import ActionButton from "@/components/ui/buttons/ActionButton";
import { setUserPassword } from "@/lib/api/auth";

export default function SetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") ?? "");
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!token) {
      setError("Tautan tidak memiliki token. Minta tautan password baru.");
      return;
    }
    if (password.length < 10) {
      setError("Password minimal 10 karakter.");
      return;
    }
    if (password !== confirmation) {
      setError("Konfirmasi password tidak sama.");
      return;
    }

    setLoading(true);
    try {
      const result = await setUserPassword(token, password);
      setSuccess(result.message);
      window.setTimeout(() => router.replace("/login"), 1200);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Password gagal disimpan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[var(--bg)] px-5 py-10 text-[var(--fg)]">
      <section className="w-full max-w-md rounded-3xl border border-[var(--border-soft)] bg-[var(--surface)] p-7 shadow-xl sm:p-9">
        <p className="text-sm font-semibold text-[var(--primary)]">Akun Aruna</p>
        <h1 className="mt-2 text-2xl font-semibold">Buat password</h1>
        <p className="mt-2 text-sm text-[var(--text-soft)]">
          Gunakan password minimal 10 karakter. Tautan hanya dapat dipakai sekali.
        </p>

        {error && <p role="alert" className="mt-5 rounded-xl bg-[var(--danger)]/10 p-3 text-sm text-[var(--danger)]">{error}</p>}
        {success && <p role="status" className="mt-5 rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-700">{success}</p>}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <TextInput
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="Password baru"
            value={password}
            onChange={(value) => setPassword(value)}
            required
          />
          <TextInput
            type="password"
            name="confirmation"
            autoComplete="new-password"
            placeholder="Ulangi password baru"
            value={confirmation}
            onChange={(value) => setConfirmation(value)}
            required
          />
          <ActionButton type="submit" loading={loading} className="h-12 w-full rounded-xl">
            Simpan password
          </ActionButton>
        </form>
      </section>
    </main>
  );
}
