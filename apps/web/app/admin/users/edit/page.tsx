// ============================================
// D:\aruna\apps\web\app\admin\users\page.tsx
// ============================================

"use client";

import { useEffect, useState } from "react";
import AdminGuard from "../../adminGuard";

// --- UI Components ---
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import SearchInput from "@/components/ui/forms/SearchInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CartTable from "@/components/ui/tables/CartTable";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // ======================================================
  // LOAD DATA FIX — hanya ambil dari json.data
  // ======================================================
  const loadUsers = async () => {
    setLoading(true);
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
      const res = await fetch(`${API}/admin/users`, {
        credentials: "include",
      });

      const json = await res.json();
      const arr = Array.isArray(json.data) ? json.data : [];

      setUsers(arr);
      setFiltered(arr);
    } catch (err) {
      console.error("LOAD USER ERROR:", err);
      setUsers([]);
      setFiltered([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // ======================================================
  // HELPER FORMATTING
  // ======================================================
  const formatPhone = (hp: string) => {
    if (!hp) return "";
    let p = hp.replace(/\D/g, "");
    if (p.startsWith("62")) return "+" + p;
    if (p.startsWith("0")) return "+62" + p.substring(1);
    return "+" + p;
  };

  const getDueStatus = (dateStr: string) => {
    if (!dateStr) return { text: "-", badge: "" };

    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.ceil((date.getTime() - now.getTime()) / 86400000);

    // Default: masih lama
    let badge = "bg-teal-500/15 dark:bg-teal-600/20 text-teal-700 dark:text-teal-300";

    // Sudah lewat jatuh tempo
    if (diff < 0)
      badge = "bg-red-500/15 dark:bg-red-600/20 text-red-700 dark:text-red-300";

    // Akan jatuh tempo ≤ 30 hari
    else if (diff <= 30)
      badge = "bg-yellow-500/15 dark:bg-yellow-600/20 text-yellow-700 dark:text-yellow-300";

    return { text: date.toLocaleDateString("id-ID"), badge };
  };

  // ======================================================
  // FILTER + SEARCH
  // ======================================================
  useEffect(() => {
    let data = Array.isArray(users) ? [...users] : [];

    if (filterStatus !== "all") {
      if (filterStatus === "paid") data = data.filter((u) => u.has_paid);
      if (filterStatus === "unpaid") data = data.filter((u) => !u.has_paid);
      if (filterStatus === "approved") data = data.filter((u) => u.is_approved);
      if (filterStatus === "pending") data = data.filter((u) => !u.is_approved);
      if (filterStatus === "due_soon") {
        data = data.filter((u) => {
          if (!u.next_due_date) return false;
          const due = new Date(u.next_due_date);
          const now = new Date();
          return (due.getTime() - now.getTime()) / 86400000 <= 30;
        });
      }
    }

    if (search.trim() !== "") {
      const s = search.toLowerCase();
      data = data.filter(
        (u) =>
          (u.nama || "").toLowerCase().includes(s) ||
          (u.email || "").toLowerCase().includes(s) ||
          (u.no_hp || "").toLowerCase().includes(s)
      );
    }

    setFiltered(data);
  }, [search, filterStatus, users]);

  // ======================================================
  // TABLE COLUMNS
  // ======================================================
  const columns = [
    { key: "no", label: "No", width: "50px" },
    { key: "user", label: "User" },
    { key: "email", label: "Email" },
    { key: "hp", label: "HP / WA" },
    { key: "unit", label: "Unit Usaha" },
    { key: "role", label: "Role" },
    { key: "deposit", label: "Deposit" },
    { key: "due", label: "Jatuh Tempo" },
    { key: "has_paid", label: "Status Bayar" },
    { key: "va_number", label: "VA Number" },
    { key: "va_bank", label: "Bank VA" },
    { key: "approved", label: "Approval" },
    { key: "aksi", label: "Aksi", width: "80px" },
  ];

  // ======================================================
  // RENDER
  // ======================================================
  return (
    <AdminGuard>
      <div className="space-y-6">
        <PageHeader title="👤 Manajemen User" subtitle="Kelola seluruh user yang terdaftar" />

        <GlassCard className="p-6 space-y-6">
          {/* SEARCH + FILTER */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SearchInput
              placeholder="Cari nama, email, atau HP..."
              value={search}
              onChange={(value) => setSearch(value)}
              className="w-full"
            />

            <SelectDropdown
              value={filterStatus}
              onChange={(val) => setFilterStatus(val as string)}
              options={[
                { value: "all", label: "Semua" },
                { value: "paid", label: "Sudah Bayar" },
                { value: "unpaid", label: "Belum Bayar" },
                { value: "approved", label: "Disetujui" },
                { value: "pending", label: "Menunggu Approval" },
                { value: "due_soon", label: "Jatuh Tempo ≤ 30 Hari" },
              ]}
              placeholder="Filter Status"
              className="w-full"
            />
          </div>

          {/* LOADING */}
          {loading && <p className="text-gray-400">Memuat data...</p>}

          {/* TABLE */}
          {!loading && filtered.length > 0 && (
            <CartTable
              columns={columns}
              data={filtered.map((u: any, index: number) => {
                const phone = formatPhone(u.no_hp);
                const due = getDueStatus(u.next_due_date);
                const units = Array.isArray(u.units) ? u.units : [];

                return {
                  no: index + 1,
                  user: u.nama || u.email?.split("@")[0],
                  email: u.email,
                  hp: phone ? (
                    <a
                      href={`https://wa.me/${phone.replace("+", "")}`}
                      className="text-teal-700 dark:text-teal-300 hover:underline"
                      target="_blank"
                    >
                      {phone}
                    </a>
                  ) : (
                    "-"
                  ),
                  unit: units.length > 0 ? (
                    <a href="/admin/unit-usaha" className="text-teal-700 dark:text-teal-300 hover:underline font-semibold">
                      {units.length} Unit
                    </a>
                  ) : (
                    "0 Unit"
                  ),
                  role: u.role || "user",
                  deposit: `Rp ${Number(u.deposit_amount || 0).toLocaleString("id-ID")}`,
                  due:
                    due.text !== "-" ? (
                      <span className={`${due.badge} px-3 py-1 rounded-lg text-sm`}>
                        {due.text}
                      </span>
                    ) : (
                      "-"
                    ),
                  has_paid: u.has_paid ? (
                    <span className="bg-green-500/15 dark:bg-green-600/20 text-green-700 dark:text-green-300 px-3 py-1 rounded-lg text-sm">
                      Lunas
                    </span>
                  ) : (
                    <span className="bg-red-500/15 dark:bg-red-600/20 text-red-700 dark:text-red-300 px-3 py-1 rounded-lg text-sm">
                      Belum Bayar
                    </span>
                  ),
                  va_number: u.va_number ? (
                    <span className="text-teal-700 dark:text-teal-300 font-semibold">{u.va_number}</span>
                  ) : (
                    "-"
                  ),
                  va_bank: u.va_bank ? u.va_bank.toUpperCase() : "-",
                  approved: u.is_approved ? (
                    <span className="bg-blue-500/15 dark:bg-blue-600/20 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-lg text-sm">
                      Disetujui
                    </span>
                  ) : (
                    <span className="bg-yellow-500/15 dark:bg-yellow-600/20 text-yellow-700 dark:text-yellow-300 px-3 py-1 rounded-lg text-sm">
                      Menunggu
                    </span>
                  ),
                  aksi: (
                    <ActionButton
                      variant="primary"
                      size="sm"
                      onClick={() => (window.location.href = `/admin/users/${u.id}`)}
                    >
                      Detail
                    </ActionButton>
                  ),
                };
              })}
            />
          )}

        {!loading && filtered.length === 0 && (
          <EmptyState
            title="User Tidak Ditemukan"
            description="Tidak ada data user yang sesuai dengan pencarian."
          />
        )}
        </GlassCard>
      </div>
    </AdminGuard>
  );
}
