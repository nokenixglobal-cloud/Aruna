//==============================================
// D:\aruna\apps\web\app\(admin)\admins\page.tsx
//==============================================

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

import AdminGuard from "../adminGuard";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";

export default function AdminListPage() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  /* ================= LOAD ADMIN ================= */
  const loadAdmins = async () => {
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
      const res = await fetch(`${API}/admin/admins`, { credentials: "include" });

      if (res.status === 401) {
        setAdmins([]);
        setLoading(false);
        return;
      }

      const json = await res.json().catch(() => null);

      const list =
        Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.admins)
          ? json.admins
          : [];

      setAdmins(list);
    } catch {
      setAdmins([]);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  /* ================= DELETE ================= */
  const deleteAdmin = async (id: number) => {
    if (!confirm("Hapus admin ini?")) return;

    const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
    const res = await fetch(`${API}/admin/admins/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (res.status === 401) {
      alert("Sesi admin berakhir. Silakan login ulang.");
      return;
    }

    const data = await res.json().catch(() => null);

    if (data?.message) {
      setMsg("Admin berhasil dihapus.");
      loadAdmins();
    } else {
      alert("Gagal menghapus admin.");
    }
  };

  /* ================= RESET PASSWORD ================= */
  const resetPass = async (id: number) => {
    if (!confirm("Reset password admin ini ke 123456?")) return;

    const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
    const res = await fetch(`${API}/admin/admins/reset-password/${id}`, {
      method: "POST",
      credentials: "include",
    });

    if (res.status === 401) {
      alert("Sesi admin telah berakhir. Silakan login ulang.");
      return;
    }

    const data = await res.json().catch(() => null);

    if (data?.message) {
      alert("Password berhasil di-reset ke: 123456");
    } else {
      alert("Gagal mereset password admin.");
    }
  };

  /* ================= SKELETON ================= */
  const Skeleton = () => (
    <div className="grid gap-4">
      {[1, 2, 3].map(i => (
        <GlassCard
          key={i}
          className="h-24 animate-pulse rounded-xl opacity-40"
        />
      ))}
    </div>
  );

  /* ================= UI ================= */
  return (
    <AdminGuard>
      <div className="space-y-6">

        <PageHeader
          title="👑 Administrators"
          subtitle="Kelola akun admin sistem"
          actions={
            <Link href="/admin/admins/add">
              <ActionButton variant="primary">+ Tambah Admin</ActionButton>
            </Link>
          }
        />

        {/* === SUCCESS MESSAGE === */}
        {msg && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-emerald-500/20 border border-emerald-400 text-emerald-100 px-4 py-3 rounded-lg"
          >
            {msg}
          </motion.div>
        )}

        <GlassCard className="p-6 space-y-4">
          {/* === LIST === */}
          {loading ? (
            <Skeleton />

          ) : admins.length === 0 ? (
            <EmptyState
              title="Belum Ada Admin"
              description="Belum ada administrator yang terdaftar."
            />

          ) : (
            <div className="space-y-3">
              {admins.map((a, idx) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <GlassCard
                    className="
                      flex flex-col md:flex-row justify-between items-start md:items-center
                      gap-4 px-5 py-4 rounded-xl border border-gray-300 dark:border-white/10
                      hover:border-gray-500/40 dark:hover:border-white/20 transition-colors duration-200
                    "
                  >

                    {/* LEFT */}
                    <div className="space-y-0.5">
                      <p className="font-semibold text-lg tracking-wide text-gray-900 dark:text-white">
                        {a.nama || "Tanpa Nama"}
                      </p>

                      <p className="text-gray-700 dark:text-gray-400 text-sm">{a.email}</p>

                      <span
                        className="
                          text-xs px-2 py-0.5 rounded-full inline-block mt-1
                          bg-indigo-500/20 text-indigo-700 dark:text-indigo-200 border-indigo-500/40
                        "
                      >
                        Role: {a.role}
                      </span>
                    </div>

                    {/* RIGHT */}
                    <div className="flex gap-2 self-end md:self-auto">
                      <ActionButton
                        variant="secondary"
                        onClick={() => resetPass(a.id)}
                        className="
                          text-sm
                          border border-teal-400/40 dark:border-teal-300/40
                          text-teal-600 dark:text-teal-300
                          hover:border-teal-500/60 dark:hover:border-teal-300/60
                        "
                      >
                        Reset Password
                      </ActionButton>

                      <ActionButton
                        variant="danger"
                        onClick={() => deleteAdmin(a.id)}
                        className="text-sm"
                      >
                        Hapus
                      </ActionButton>
                    </div>

                  </GlassCard>
                </motion.div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </AdminGuard>
  );
}
