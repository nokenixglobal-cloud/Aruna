// =================================================
// D:\aruna\apps\web\app\admin\users\[id]\page.tsx
// =================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import AdminGuard from "../../adminGuard";

/* FORMAT HP */
function formatHP(hp: string) {
  if (!hp) return "";
  let p = hp.replace(/[^0-9]/g, "");
  if (p.startsWith("62")) return p;
  if (p.startsWith("0")) return "62" + p.slice(1);
  return p;
}

export default function UserDetail() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const approvalId = Number(searchParams.get("approval_id"));
  const userId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const [company, setCompany] = useState<any>(null);
  const [loadingCompany, setLoadingCompany] = useState(false);
  const [companyLegalitas, setCompanyLegalitas] = useState<any>(null);
  const [loadingLegalitas, setLoadingLegalitas] = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  const BASE_URL = API.replace("/api", "");

  /* LOAD DATA FULL */
  const loadDetail = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API}/admin/core/users/${userId}`, {
        credentials: "include",
      });

      if (!res.ok) return setData(null);

      const json = await res.json();
      setData(json?.data ?? null);
    } catch (e) {
      console.error(e);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
    COMPANY CORE (FINAL)
    ========================================================= */

  const loadCompanyCore = async (companyId: string) => {
    if (!companyId) {
      setCompany(null);
      return;
    }

    try {
      setLoadingCompany(true);

      const res = await fetch(
        `${API}/core/company/${companyId}`, // endpoint final
        { credentials: "include" }
      );

      if (!res.ok) {
        setCompany(null);
        return;
      }

      const json = await res.json();
      setCompany(json?.data ?? null); // tetap pakai data
    } catch (err) {
      console.error("loadCompanyCore error:", err);
      setCompany(null);
    } finally {
      setLoadingCompany(false);
    }
  };

  /* COMPANY-LEGALITAS */

  useEffect(() => {
    if (!userId || userId === "undefined") return;
    setCompanyLegalitas(null);
    loadDetail();
  }, [userId]);

  // FETCH COMPANY LEGALITAS (SESUI BACKEND)
  const loadCompanyLegalitas = async (companyId: string) => {
    try {
      setLoadingLegalitas(true);

      const res = await fetch(
        `${API}/company/legalitas/${companyId}`,
        { credentials: "include" }
      );

      if (!res.ok) {
        setCompanyLegalitas(null);
        return;
      }

      const text = await res.text();

      if (!text) {
        setCompanyLegalitas(null);
        return;
      }

      const json = JSON.parse(text);
      setCompanyLegalitas(json?.data ?? json);

    } finally {
      setLoadingLegalitas(false);
    }
  };

  // TRIGGER SETELAH DATA COMPANY ADA
    useEffect(() => {
      if (data?.user?.company_id) {
        loadCompanyCore(data.user.company_id);
        loadCompanyLegalitas(data.user.company_id);
      }
    }, [data?.user?.company_id]);

    /* APPROVE USER */
  const approveCompany = async () => {
    if (!approvalId) {
      alert("Approval ID tidak ditemukan");
      return;
    }

    if (!confirm("Yakin approve perusahaan ini?")) return;

    setApproving(true);
    try {
      const res = await fetch(
        `${API}/system/admin/approve-company/${approvalId}`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      const json = await res.json();
      if (!res.ok) throw new Error(json.message);

      alert("Perusahaan berhasil di-approve!");
      window.location.reload();

    } catch (err: any) {
      alert("Gagal approve: " + err.message);
    } finally {
      setApproving(false);
    }
  };


  if (loading)
    return (
      <AdminGuard>
        <p className="text-center text-gray-500 dark:text-gray-300 mt-20 animate-pulse">
          Memuat data...
        </p>
      </AdminGuard>
    );

  if (!data)
    return (
      <AdminGuard>
        <p className="text-center text-red-600 dark:text-red-400 mt-20">
          Data tidak ditemukan.
        </p>
      </AdminGuard>
    );

  // normalize
  const userRaw = data.user ?? {};
  const user = {
    id: userRaw.id,
    nama: userRaw.nama ?? "",
    email: userRaw.email ?? "",
    no_hp: userRaw.no_hp ?? "",
    deposit_amount: userRaw.deposit_amount ?? 0,
    has_paid: userRaw.has_paid ?? false,
    is_approved: userRaw.is_approved ?? false,
    va_number: userRaw.va_number ?? "",
    va_bank: userRaw.va_bank ?? "",
  };

  const units = Array.isArray(data.units) ? data.units : [];
  const transactions = Array.isArray(data.transactions) ? data.transactions : [];

  return (
    <AdminGuard>
      <div className="max-w-4xl mx-auto py-16 text-gray-800 dark:text-gray-200">
        <h1 className="
          text-3xl font-extrabold mb-6 text-center
          text-teal-700 dark:text-teal-300
          drop-shadow-sm
        ">
          Detail User
        </h1>

        {/* USER CARD */}
        <div className="
          p-6 rounded-lg border shadow mb-6
          bg-white/80 dark:bg-[#0f172a]/60
          border-gray-300/40 dark:border-white/10
          backdrop-blur-sm
        ">
          <div className="flex items-center gap-4">
            <div className="
              w-16 h-16 rounded-lg flex items-center justify-center
              text-2xl font-bold
              bg-gradient-to-br from-teal-400 to-emerald-600
              text-white shadow
            ">
              {(user.nama || user.email)[0]?.toUpperCase()}
            </div>

            <div className="flex-1">
              <p className="text-xl font-bold text-teal-700 dark:text-teal-300">
                {user.nama || "-"}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {user.email}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs text-gray-600 dark:text-gray-400">VA Number</p>
              <p className="font-semibold text-cyan-700 dark:text-cyan-300">
                {user.va_number || "-"}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {user.va_bank ? user.va_bank.toUpperCase() : "-"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            <div className="
              p-3 rounded-md border
              bg-gray-50 dark:bg-white/5
              border-gray-300/50 dark:border-white/10
            ">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Nomor WA
              </p>
              <p className="font-medium text-gray-800 dark:text-gray-200">
                {user.no_hp ? "+" + formatHP(user.no_hp) : "-"}
              </p>
            </div>

            <div className="
              p-3 rounded-md border
              bg-gray-50 dark:bg-white/5
              border-gray-300/50 dark:border-white/10
            ">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Deposit
              </p>
              <p className="font-semibold text-teal-700 dark:text-teal-300">
                {user.has_paid
                  ? `Rp ${Number(user.deposit_amount || 0).toLocaleString()}`
                  : "Belum Bayar"}
              </p>
            </div>

            <div className="
              p-3 rounded-md border
              bg-gray-50 dark:bg-white/5
              border-gray-300/50 dark:border-white/10
            ">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Status
              </p>
              <p className="font-medium space-x-1">
                {user.has_paid ? (
                  <span className="text-green-700 dark:text-green-400 font-semibold">
                    ✔ Lunas
                  </span>
                ) : (
                  <span className="text-red-700 dark:text-red-400 font-semibold">
                    ✖ Belum Bayar
                  </span>
                )}
                {" • "}
                {user.is_approved ? (
                  <span className="text-blue-700 dark:text-blue-300 font-semibold">
                    Disetujui
                  </span>
                ) : (
                  <span className="text-yellow-700 dark:text-yellow-300 font-semibold">
                    Menunggu
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Approve */}
          <div className="mt-4 flex justify-end">
            {!user.is_approved ? (
              user.has_paid ? (
                <button
                  onClick={approveCompany}
                  disabled={approving}
                  className="
                    px-4 py-2 rounded-md font-semibold shadow
                    text-white bg-teal-600 hover:bg-teal-700
                    disabled:opacity-60 transition
                  "
                >
                  {approving ? "Memproses..." : "Approve"}
                </button>
              ) : (
                <span className="
                  px-3 py-1 rounded-md text-sm font-semibold
                  text-red-700 dark:text-red-400
                  bg-red-100 dark:bg-red-600/30
                ">
                  Belum Lunas
                </span>
              )
            ) : (
              <span className="
                px-3 py-1 rounded-md text-sm font-semibold
                text-blue-700 dark:text-blue-300
                bg-blue-100 dark:bg-blue-600/30
              ">
                Sudah di-approve
              </span>
            )}
          </div>
        </div>

        {/* ========================= */}
        {/* COMPANY */}
        {/* ========================= */}
        <div
          className="
            p-6 rounded-lg border shadow mb-6
            bg-white/80 dark:bg-white/5
            border-gray-300/40 dark:border-white/10
            backdrop-blur-sm
          "
        >
          <h2 className="text-lg font-semibold text-teal-700 dark:text-teal-300 mb-4">
            Informasi Perusahaan
          </h2>

          {!company ? (
            <p className="text-gray-600 dark:text-gray-400">
              Belum ada data perusahaan.
            </p>
          ) : (
            <div className="flex gap-4 items-start">

              {/* CONTENT */}
              <div className="flex-1 space-y-4 text-sm">
                {/* ========================= */}
                {/* COMPANY CORE */}
                {/* ========================= */}
                <div>
                  <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Company Core
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      ["Nama", company.company_name],
                      ["Bentuk", company.company_type_kode],
                      ["Alamat", company.company_address],
                      ["Email", company.company_email],
                      ["Telepon", company.no_telp],
                    ].map(([label, value]) => (
                      <p key={label}>
                        <span className="text-gray-600 dark:text-gray-400">
                          {label}:
                        </span>{" "}
                        {value || "-"}
                      </p>
                    ))}
                  </div>
                </div>

                {/* ========================= */}
                {/* COMPANY LEGALITAS */}
                {/* ========================= */}
                <div>
                  <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Company Legalitas
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      ["NPWP", companyLegalitas?.npwp],
                      ["NIB", companyLegalitas?.nib],
                      ["No Akte", companyLegalitas?.no_akte],
                      ["Notaris", companyLegalitas?.notaris],
                      ["SBU", companyLegalitas?.sbu],
                    ].map(([label, value]) => (
                      <p key={label}>
                        <span className="text-gray-600 dark:text-gray-400">
                          {label}:
                        </span>{" "}
                        {value || "-"}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ========================= */}
        {/* UNITS */}
        {/* ========================= */}
        <div className="
          p-6 rounded-lg border shadow mb-6
          bg-white/80 dark:bg-white/5
          border-gray-300/40 dark:border-white/10
          backdrop-blur-sm
        ">
          <h2 className="text-lg font-semibold text-teal-700 dark:text-teal-300 mb-3">
            Unit Usaha
          </h2>

          {(!Array.isArray(units) || units.length === 0) && (
            <p className="text-gray-600 dark:text-gray-400">Tidak ada unit usaha.</p>
          )}
          <div className="space-y-4">
            {Array.isArray(company?.units) &&
              company.units.map((u: any) => {
                const name = u.unit_name || "-";
                const alamat = u.unit_address || "-";
                const bidang = u.bidang_usaha?.map((s: any) => s.sector_name).join(", ") || "-";
                const logoFile = u.unit_logo || null;

                return (
                  <div key={u.unit_uuid} className="flex items-center gap-4 p-3 rounded-lg border shadow bg-gray-50 dark:bg-white/5 border-gray-300/40 dark:border-white/10">
                    <div className="text-sm">
                      <p className="font-semibold text-teal-700 dark:text-teal-300">{name}</p>
                      <p className="text-gray-700 dark:text-gray-400">
                        <span className="text-gray-600 dark:text-gray-500">Alamat:</span> {alamat}
                      </p>
                      <p className="text-gray-700 dark:text-gray-400">
                        <span className="text-gray-600 dark:text-gray-500">Bidang Usaha:</span> {bidang}
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* ========================= */}
        {/* TRANSACTIONS */}
        {/* ========================= */}
        <div className="
          p-6 rounded-lg border shadow mb-6
          bg-white/80 dark:bg-white/5
          border-gray-300/40 dark:border-white/10
          backdrop-blur-sm
        ">
          <h2 className="text-lg font-semibold text-teal-700 dark:text-teal-300 mb-3">
            Riwayat Transaksi
          </h2>

          {transactions.length === 0 && (
            <p className="text-gray-600 dark:text-gray-400">
              Belum ada transaksi.
            </p>
          )}

          <div className="space-y-3">
            {transactions.map((t: any) => (
              <div
                key={t.id}
                className="
                  flex justify-between items-center p-3 rounded-md border
                  bg-gray-100/60 dark:bg-[#071025]/40
                  border-gray-300/40 dark:border-white/10
                "
              >
                <div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {t.type || "-"}
                  </p>
                  <p className="text-xs text-gray-700/70 dark:text-gray-400">
                    {new Date(t.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-semibold text-cyan-700 dark:text-cyan-300">
                    Rp {Number(t.amount || 0).toLocaleString()}
                  </p>
                  <p className="text-sm font-semibold">
                    {(t.status === "approved" || t.status === "PAID") ? (
                      <span className="text-green-700 dark:text-green-400">
                        ✔ Berhasil
                      </span>
                    ) : (
                      <span className="text-yellow-700 dark:text-yellow-300">
                        ⏳ {t.status ?? "-"}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BACK BUTTON */}
        <div className="text-center">
          <button
            onClick={() => router.push("/admin/users")}
            className="
              px-4 py-2 rounded-md shadow font-semibold
              bg-gray-300 hover:bg-gray-400 text-gray-800
              dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200
              transition
            "
          >
            ← Kembali
          </button>
        </div>
      </div>
    </AdminGuard>
  );
}
