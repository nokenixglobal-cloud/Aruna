// =================================================
// D:\aruna\apps\web\app\(admin)\admins\add\page.tsx
// =================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function AddAdminPage() {
  const router = useRouter();

  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // visibility toggle
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const submit = async () => {
    setErrorMsg("");

    if (!password || !confirm) {
      setErrorMsg("Password dan konfirmasi wajib diisi.");
      return;
    }

    if (password !== confirm) {
      setErrorMsg("Konfirmasi password tidak cocok.");
      return;
    }

    try {
      const API =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

      const res = await fetch(`${API}/admin/admins/add`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama,
          email,
          username: email,
          password,
          role: "admin",
          status: "active",
        }),
      });

      if (!res.ok) {
        const err = await res.text().catch(() => "Gagal menambahkan admin");
        throw new Error(err);
      }

      alert("Admin baru berhasil dibuat!");
      router.push("/admin/admins");
    } catch (err) {
      setErrorMsg("Terjadi kesalahan pada server.");
    }
  };

  return (
    <div className="p-8 text-white max-w-xl mx-auto relative">

      {/* X BUTTON */}
      <button
        onClick={() => router.push("/admin/admins")}
        className="
          absolute top-4 right-4 p-2 
          bg-white/10 hover:bg-white/20 
          rounded-full transition shadow-md
        "
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6 text-white"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* HEADER */}
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl font-bold mb-8 text-teal-300 drop-shadow-[0_0_15px_#14b8a6]"
      >
        Tambah Admin Baru
      </motion.h1>

      {/* ERROR MESSAGE */}
      {errorMsg && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="
            bg-red-600/20 border border-red-500 
            p-3 rounded-lg mb-4 text-sm text-red-300
          "
        >
          {errorMsg}
        </motion.div>
      )}

      {/* FORM */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl p-6 space-y-5">

        {/* NAMA */}
        <div>
          <label className="block mb-1 font-semibold text-gray-200">Nama Admin</label>
          <input
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className="
              w-full px-4 py-3 rounded-xl 
              bg-white/20 text-white placeholder-gray-300 
              border border-white/30 backdrop-blur-sm
              focus:ring-2 focus:ring-teal-400 outline-none
            "
            placeholder="Nama lengkap"
          />
        </div>

        {/* EMAIL */}
        <div>
          <label className="block mb-1 font-semibold text-gray-200">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="
              w-full px-4 py-3 rounded-xl 
              bg-white/20 text-white placeholder-gray-300 
              border border-white/30 backdrop-blur-sm
              focus:ring-2 focus:ring-teal-400 outline-none
            "
            placeholder="email@example.com"
          />
        </div>

        {/* PASSWORD */}
        <div className="relative">
          <label className="block mb-1 font-semibold text-gray-200">Password</label>

          <input
            type={showPass ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="
              w-full px-4 py-3 rounded-xl pr-12
              bg-white/20 text-white placeholder-gray-300 
              border border-white/30 backdrop-blur-sm
              focus:ring-2 focus:ring-teal-400 outline-none
            "
            placeholder="••••••••"
          />

          {/* EYE BUTTON */}
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3 top-11 transform -translate-y-1/2 text-gray-200 hover:text-white"
          >
            {showPass ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5"
                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-4.477-10-10
                  0-1.245.227-2.437.64-3.535M6.28 6.28A9.97 9.97 0 0112 5c5.523 0 10 4.477 10 10
                  0 1.245-.227 2.437-.64 3.535M9.88 9.88a3 3 0 104.24 4.24M3 3l18 18" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5"
                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm6 0c0 1.657-4 6-9 6S3 13.657 3 12
                  s4-6 9-6 9 4.343 9 6z" />
              </svg>
            )}
          </button>
        </div>

        {/* CONFIRM PASSWORD */}
        <div className="relative">
          <label className="block mb-1 font-semibold text-gray-200">
            Konfirmasi Password
          </label>

          <input
            type={showConfirm ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={`
              w-full px-4 py-3 rounded-xl pr-12
              bg-white/20 text-white placeholder-gray-300 
              border backdrop-blur-sm outline-none
              ${
                confirm && password !== confirm
                  ? "border-red-400 focus:ring-2 focus:ring-red-500"
                  : "border-white/30 focus:ring-2 focus:ring-teal-400"
              }
            `}
            placeholder="Ulangi password"
          />

          {/* EYE BUTTON */}
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            className="absolute right-3 top-11 transform -translate-y-1/2 text-gray-200 hover:text-white"
          >
            {showConfirm ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5"
                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-4.477-10-10
                  0-1.245-.227-2.437-.64-3.535M6.28 6.28A9.97 9.97 0 0112 5c5.523 0 10 4.477 10 10
                  0 1.245-.227 2.437-.64 3.535M9.88 9.88a3 3 0 104.24 4.24M3 3l18 18" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5"
                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm6 0c0 1.657-4 6-9 6S3 13.657 3 12
                  s4-6 9-6 9 4.343 9 6z" />
              </svg>
            )}
          </button>

          {/* REAL-TIME ERROR */}
          {confirm && password !== confirm && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-red-400 text-sm mt-1"
            >
              ⚠️ Konfirmasi password tidak cocok.
            </motion.p>
          )}
        </div>

        {/* SUBMIT */}
        <button
          onClick={submit}
          className="
            w-full py-3 rounded-xl 
            bg-teal-500 hover:bg-teal-400 
            text-white font-semibold
            shadow-[0_0_15px_#14b8a670]
            transition
          "
        >
          Simpan Admin Baru
        </button>
      </div>

      {/* BACK BUTTON */}
      <div className="mt-6">
        <button
          onClick={() => router.push("/admin/admins")}
          className="
            w-full py-3 rounded-xl 
            bg-white/10 hover:bg-white/20 
            border border-white/20 
            transition
          "
        >
          ← Kembali ke Daftar Admin
        </button>
      </div>
    </div>
  );
}
