//===========================================================
// D:\aruna\apps\web\app\admin\system-security\roles\page.tsx
//===========================================================

"use client";

import { useEffect, useState } from "react";
import axios from "@/lib/axios";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import EmptyState from "@/components/ui/common/EmptyState";
import { ArrowLeft } from "lucide-react";

export default function RolesPage() {
  const router = useRouter();    
  const [roles, setRoles] = useState<any[]>([]);
  const [openForm, setOpenForm] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    const res = await axios.get("/admin/system-security/roles");
    setRoles(res.data ?? []);
  };

  const createRole = async () => {
    if (!name.trim()) return;

    await axios.post("/admin/system-security/roles", { name });

    setName("");
    setOpenForm(false);
    loadRoles();
  };

  return (
    <div className="w-full px-4 pb-20 space-y-8">
      <PageHeader
        title="System Roles"
        subtitle="Pengaturan master role sistem"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }				
      />

      {!openForm && (
        <ActionButton
          variant="primary"
          className="min-w-[180px] justify-center"
          onClick={() => setOpenForm(true)}
        >
          + Tambah Role
        </ActionButton>
      )}

      {openForm && (
        <div className="rounded-xl border border-slate-200/50 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 backdrop-blur p-6 space-y-6">
          <TextInput
            label="Role Name"
            value={name}
						onChange={(value) => setName(String(value))}
          />

          <div className="flex gap-2 pt-4">
            <ActionButton
              variant="outline"
              onClick={() => setOpenForm(false)}
            >
              Tutup
            </ActionButton>

            <ActionButton
              variant="primary"
              onClick={createRole}
            >
              Simpan Role
            </ActionButton>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {roles.length === 0 ? (
          <GlassCard>
            <EmptyState
              title="Belum Ada Role"
              description="Role sistem belum tersedia. Tambahkan role untuk mulai mengatur struktur akses pengguna."
            />
          </GlassCard>
        ) : (
          roles.map((r) => (
            <GlassCard
              key={r.id}
              className="py-3 border-b border-slate-200/40 dark:border-slate-800 text-sm font-medium"
            >
              {r.name}
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}