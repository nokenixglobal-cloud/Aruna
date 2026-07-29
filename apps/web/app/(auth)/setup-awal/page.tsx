//===============================================
// D:\aruna\apps\web\app\user\setup-awal\page.tsx
//===============================================

"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function SetupAwalPage() {
  const router = useRouter();

  // ================= LOGIN CHECK =================
  useEffect(() => {
    fetch(`${API_URL}/auth/check`, {
      credentials: "include",
    })
      .then((res) => {
        if (res.status === 401) {
          router.replace("/login-baru");
        }
      })
      .catch(() => router.replace("/login-baru"));
  }, [router]);

  // ================= STATE =================
  const [step, setStep] = useState(1);

  const [companyTypes, setCompanyTypes] = useState<any[]>([]);
  const [bidangList, setBidangList] = useState<any[]>([]);

  const [namaPerusahaan, setNamaPerusahaan] = useState("");
  const [companyTypeKode, setCompanyTypeKode] = useState("");
  const [alamat, setAlamat] = useState("");
  const [emailPerusahaan, setEmailPerusahaan] = useState("");
  const [telp, setTelp] = useState("");

  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");

  const [openedBidang, setOpenedBidang] = useState<string | null>(null);
  const [selectedBidang, setSelectedBidang] = useState<string[]>([]);
  const [unitDetails, setUnitDetails] = useState<any>({});

  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [bank, setBank] = useState<string | null>("bni");

  const [pricingBackend, setPricingBackend] = useState<any[]>([]);

  // ================= LOAD MASTER =================
  useEffect(() => {
    // --- COMPANY TYPES ---
    fetch(`${API_URL}/settings/company-types`, { credentials: "include" })
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res)) {
          setCompanyTypes(res);
        } else if (Array.isArray(res?.data)) {
          setCompanyTypes(res.data);
        } else {
          setCompanyTypes([]);
        }
      });

    // --- BIDANG USAHA ---
    fetch(`${API_URL}/operations/bidang-usaha`, { credentials: "include" })
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res)) {
          setBidangList(res);
        } else if (Array.isArray(res?.data)) {
          setBidangList(res.data);
        } else {
          setBidangList([]);
        }
      });

    // --- PRICING ---
    fetch(`${API_URL}/setup-awal/pricing`, { credentials: "include" })
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res)) {
          setPricingBackend(res);
        } else if (Array.isArray(res?.data)) {
          setPricingBackend(res.data);
        } else {
          setPricingBackend([]);
        }
      });
  }, []);

  // ================= LOGIC =================
  const toggleBidang = (id: string) => {
    setSelectedBidang((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

    setUnitDetails((prev: any) =>
      prev[id] ? (() => { const c = { ...prev }; delete c[id]; return c; })() :
      { ...prev, [id]: [] }
    );
  };

  const addUnit = (bidang_id: string) => {
    setUnitDetails((prev: any) => ({
      ...prev,
      [bidang_id]: [...(prev[bidang_id] || []), { nama_unit: "", alamat_unit: "", logo: null, preview: "" }],
    }));
  };
  
  const removeUnit = (bidang_id: string, index: number) => {
    setUnitDetails((prev: any) => {
      const copy = { ...prev };

      copy[bidang_id] = copy[bidang_id].filter(
        (_: any, i: number) => i !== index
      );

      return copy;
    });
  };

  const updateUnitField = (bidang_id: string, index: number, field: string, value: string) => {
    const copy = [...unitDetails[bidang_id]];
    copy[index][field] = value;
    setUnitDetails({ ...unitDetails, [bidang_id]: copy });
  };

  // ── FIX: updateUnitLogo ──
  const updateUnitLogo = (bidang_id: string, index: number, e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setUnitDetails((prev: any) => {
      const copy = [...(prev[bidang_id] || [])];
      copy[index] = { ...copy[index], logo: file, preview };
      return { ...prev, [bidang_id]: copy };
    });
  };

  // ── FIX: getUnitCount ──
  const getUnitCount = () => {
    let total = 0;
    selectedBidang.forEach((id) => {
      total += (unitDetails[id]?.length || 0);
    });
    return total;
  };

  // ── FIX: bankLogos (logo bank untuk UI pembayaran) ──
  const bankLogos: Record<string, string> = {
    bni: "/banks/bni.png",
    bca: "/banks/bca.png",
    bri: "/banks/bri.png",
    mandiri: "/banks/mandiri.png",
    bsi: "/banks/bsi.png",
  };

  const handleLogo = (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogo(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const step1Valid =
    namaPerusahaan && companyTypeKode && alamat && emailPerusahaan && telp;

  const step2Valid =
    selectedBidang.length &&
    selectedBidang.every((b) => (unitDetails[b]?.length || 0) > 0);

  const getPrice = () => {
    let total = 0;
    selectedBidang.forEach((id) => {
      const bidang = bidangList.find((b) => b.sector_uuid === id);
      const price = pricingBackend.find((p) => p.bidang_usaha_kode === bidang?.kode);
      if (price) total += price.final_price;
    });
    return total;
  };

  // ================= SUBMIT =================
  const submitAll = async () => {
    const fd = new FormData();

    fd.append("company_name", namaPerusahaan);
    fd.append("company_type_kode", companyTypeKode);
    fd.append("company_address", alamat);
    fd.append("company_email", emailPerusahaan);
    fd.append("no_telp", telp);
    if (logo) fd.append("company_logo", logo);

    const units: any[] = [];
    selectedBidang.forEach((bid) =>
      unitDetails[bid].forEach((u: any) =>
        units.push({ bidang_id: bid, nama_unit: u.nama_unit, alamat_unit: u.alamat_unit })
      )
    );

    fd.append("units", JSON.stringify(units));
    fd.append("bank", bank || "");
    fd.append("total", String(getPrice()));

    const res = await fetch(`${API_URL}/setup-awal/submit`, {
      method: "POST",
      credentials: "include",
      body: fd,
    });

    if (!res.ok) return alert("Gagal submit");

    if (paymentMethod === "QRIS") {
      router.replace(`/user/setup-awal/payment/qris?total=${getPrice()}`);
    } else {
      router.replace(`/user/setup-awal/payment/va?bank=${bank}&total=${getPrice()}`);
    }
  };

  // ==============================
  // Tampilan UI Aruna Premium 2025
  // ==============================
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] to-[#1e293b] p-6 text-white">

      {/* ============================================ */}
      {/* HEADER */}
      {/* ============================================ */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold tracking-wide">Setup Awal Akun Bisnis</h1>
        <p className="text-gray-300 mt-1">Lengkapi data berikut untuk mengaktifkan dashboard Anda.</p>
      </div>

      {/* PROGRESS BAR */}
      <div className="max-w-3xl mx-auto mb-10">
        <div className="flex justify-between text-sm mb-2">
          <span className={step >= 1 ? "text-teal-300" : "text-gray-400"}>1. Company</span>
          <span className={step >= 2 ? "text-teal-300" : "text-gray-400"}>2. Unit Usaha</span>
          <span className={step >= 3 ? "text-teal-300" : "text-gray-400"}>3. Harga</span>
          <span className={step >= 4 ? "text-teal-300" : "text-gray-400"}>4. Pembayaran</span>
        </div>

        <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-400 transition-all duration-500"
            style={{
              width:
                step === 1 ? "25%" :
                step === 2 ? "50%" :
                step === 3 ? "75%" : "100%",
            }}
          ></div>
        </div>
      </div>

      {/* ============================================ */}
      {/* STEP 1 — COMPANY */}
      {/* ============================================ */}
      {step === 1 && (
        <div className="max-w-3xl mx-auto bg-white/10 p-8 rounded-3xl border border-white/20 space-y-6">

          <h2 className="text-2xl font-bold mb-3 text-teal-300">Data Company</h2>

          <div>
            <label className="font-semibold">Nama Company</label>
            <input
              className="mt-1 w-full px-4 py-2 rounded-xl bg-[#1e293b] text-white border border-white/20"
              placeholder="Nama Company"
              value={namaPerusahaan}
              onChange={(e) => setNamaPerusahaan(e.target.value)}
            />
          </div>

          <div>
            <label className="font-semibold">Logo Company</label>
            <input type="file" accept="image/*" onChange={handleLogo} className="mt-2" />

            {logoPreview && (
              <div className="relative inline-block mt-3">
                <img
                  src={logoPreview}
                  className="w-20 h-20 rounded-xl object-cover border border-white/30"
                />
                <button
                  onClick={() => { setLogo(null); setLogoPreview(""); }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full px-[6px]"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="font-semibold">Bentuk Company</label>
            <select
              className="mt-1 w-full px-4 py-2 rounded-xl bg-[#1e293b] text-white border border-white/20 focus:outline-none"
              value={companyTypeKode}
              onChange={(e) => setCompanyTypeKode(e.target.value)}
            >
              <option value="">Pilih Bentuk Company</option>
              {companyTypes.map((b) => (
                <option key={b.kode} value={b.kode}>
                  {b.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold">Alamat Company</label>
            <textarea
              className="mt-1 w-full px-4 py-2 rounded-xl bg-[#1e293b] text-white border border-white/20"
              rows={2}
              placeholder="Alamat lengkap"
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
            />
          </div>

          <div>
            <label className="font-semibold">Email Company</label>
            <input
              className="mt-1 w-full px-4 py-2 rounded-xl bg-[#1e293b] text-white border border-white/20"
              placeholder="Email Company"
              value={emailPerusahaan}
              onChange={(e) => setEmailPerusahaan(e.target.value)}
            />
          </div>

          <div>
            <label className="font-semibold">No HP / WA</label>
            <input
              className="mt-1 w-full px-4 py-2 rounded-xl bg-[#1e293b] text-white border border-white/20"
              placeholder="0812xxxxxxx"
              value={telp}
              onChange={(e) => setTelp(e.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <button
              disabled={!step1Valid}
              onClick={() => setStep(2)}
              className={`px-6 py-3 rounded-xl ${
                step1Valid ? "bg-teal-500 hover:bg-teal-400" : "bg-gray-600 opacity-50"
              }`}
            >
              Lanjutkan ➜
            </button>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* STEP 2 — UNIT PER BIDANG */}
      {/* ============================================ */}
      {step === 2 && (
        <div className="max-w-3xl mx-auto bg-white/10 p-8 rounded-3xl border border-white/20 space-y-6">
          <h2 className="text-2xl font-bold text-teal-300 mb-6">Pilih Bidang & Unit Usaha</h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {bidangList.map((b) => (
              <div
                key={b.sector_uuid}                         
                onClick={() => {
                  toggleBidang(b.sector_uuid);
                  setOpenedBidang(b.sector_uuid);
                }}
                className={`cursor-pointer p-4 rounded-xl border text-center ${
                  selectedBidang.includes(b.sector_uuid)
                    ? "bg-teal-500/30 border-teal-400"
                    : "bg-white/10 border-white/30"
                }`}
              >
                {b.icon && (
                  <img
                    src={b.icon}
                    className="w-12 h-12 mx-auto mb-3"
                  />
                )}
                <h3 className="font-semibold">{b.nama}</h3> {/* ⬅️ dari DB */}
              </div>
            ))}
          </div>


          {/* ================= FORM PER BIDANG ================= */}
          {selectedBidang.map((bidang_id) => {
            const bidang = bidangList.find((x) => x.sector_uuid === bidang_id);

            // kalau bukan bidang yang sedang dibuka → jangan render
            if (openedBidang !== bidang_id) return null;

            return (
              <div
                key={bidang_id}
                className="mt-6 bg-white/10 p-5 rounded-2xl border border-white/20"
              >
                {/* ===== HEADER BIDANG ===== */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {bidang?.icon && (
                      <img
                        src={bidang.icon}
                        alt={bidang?.nama}
                        className="w-8 h-8 object-contain"
                      />
                    )}
                    <h3 className="text-xl font-bold text-teal-300">
                      {bidang?.nama}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpenedBidang(null)}
                    className="text-sm px-3 py-1 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30"
                  >
                    Tutup
                  </button>
                </div>

                {/* ===== LIST UNIT ===== */}
                {(unitDetails[bidang_id] || []).map((unit: any, index: number) => (
                  <div
                    key={index}
                    className="mb-5 bg-white/5 p-4 rounded-xl border border-white/10"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-semibold text-white/90">
                        Unit {index + 1}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeUnit(bidang_id, index)}
                        className="text-sm text-red-400 hover:text-red-300"
                      >
                        Hapus
                      </button>
                    </div>

                    <input
                      placeholder="Nama Unit Usaha"
                      value={unit.nama_unit}
                      onChange={(e) =>
                        updateUnitField(
                          String(bidang_id),
                          index,
                          "nama_unit",
                          e.target.value
                        )
                      }
                      className="w-full px-4 py-2 mb-3 rounded-xl bg-[#1e293b] text-white border border-white/20"
                    />

                    <textarea
                      placeholder="Alamat Unit Usaha"
                      value={unit.alamat_unit}
                      onChange={(e) =>
                        updateUnitField(
                          bidang_id,
                          index,
                          "alamat_unit",
                          e.target.value
                        )
                      }
                      rows={2}
                      className="w-full px-4 py-2 mb-3 rounded-xl bg-[#1e293b] text-white border border-white/20"
                    />

                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => updateUnitLogo(bidang_id, index, e)}
                      />

                      {unit.preview && (
                        <img
                          src={unit.preview}
                          alt="Preview Logo Unit"
                          className="w-16 h-16 mt-3 rounded-lg object-cover border border-white/20"
                        />
                      )}
                    </div>
                  </div>
                ))}

                {/* ===== ADD UNIT BUTTON ===== */}
                <button
                  type="button"
                  onClick={() => addUnit(bidang_id)}
                  className="px-4 py-2 text-sm rounded-xl bg-teal-500 hover:bg-teal-400"
                >
                  + Tambah Unit
                </button>
              </div>
            );
          })}


          <div className="flex justify-between mt-8">
            <button onClick={() => setStep(1)} className="px-6 py-3 bg-gray-600 rounded-xl">
              ◀ Kembali
            </button>

            <button
              disabled={!step2Valid}
              onClick={() => setStep(3)}
              className={`px-6 py-3 rounded-xl ${
                step2Valid ? "bg-teal-500 hover:bg-teal-400" : "bg-gray-600 opacity-50"
              }`}
            >
              Lanjutkan ➜
            </button>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* STEP 3 — HARGA */}
      {/* ============================================ */}
      {step === 3 && (
        <div className="max-w-3xl mx-auto bg-white/10 p-8 rounded-3xl border border-white/20">
          <h2 className="text-2xl font-bold mb-6 text-teal-300">Harga Layanan Tahunan</h2>

          <div className="bg-teal-500/20 p-5 rounded-xl border border-teal-400 text-center mb-6">
            <p className="text-lg">Jumlah unit: {getUnitCount()}</p>
            <p className="text-3xl font-bold mt-2 text-teal-300">
              Rp {getPrice().toLocaleString()}
              <span className="text-lg text-gray-300"> / tahun</span>
            </p>
          </div>

          <div className="flex justify-between mt-8">
            <button onClick={() => setStep(2)} className="px-6 py-3 bg-gray-600 rounded-xl">
              ◀ Kembali
            </button>

            <button
              onClick={() => setStep(4)}
              className="px-6 py-3 bg-teal-500 hover:bg-teal-400 rounded-xl"
            >
              Pilih Pembayaran ➜
            </button>
          </div>
        </div>
      )}

      {/* ============================================ */} 
      {/* STEP 4 — PAYMENT (BANK + QRIS) — SERAGAM */}
      {/* ============================================ */}
      {step === 4 && (
        <div className="max-w-3xl mx-auto bg-white/10 p-8 rounded-3xl border border-white/20 space-y-8">

          <h2 className="text-2xl font-bold text-teal-300 mb-4">
            Pilih Metode Pembayaran
          </h2>

          {/* ======================= QRIS OPTION ======================= */}
          <section>
            <p className="text-white/80 font-semibold mb-3 text-lg">
              Pembayaran Cepat (Direkomendasikan)
            </p>

            <button
              type="button"
              onClick={() => {
                setPaymentMethod("QRIS");
                setBank(null);
              }}
              className={cn(
                `w-full flex items-center gap-4 p-5 rounded-2xl border
                transition-all duration-300`,
                paymentMethod === "QRIS"
                  ? "bg-yellow-500/20 border-yellow-400"
                  : "bg-white/5 border-white/20 hover:bg-yellow-500/10 hover:border-yellow-400/40"
              )}
            >
              <img
                src="/banks/qris.png"
                className="w-14 h-14 object-contain"
              />
              <div className="text-left">
                <p className="text-xl font-bold tracking-wide text-yellow-300">
                  QRIS
                </p>
                <p className="text-sm text-white/60">
                  Scan QR — terima semua eWallet & mobile banking
                </p>
              </div>
            </button>
          </section>

          {/* ======================= BANK OPTION ======================= */}
          <section>
            <p className="text-white/80 font-semibold mb-3 text-lg">
              Transfer Bank (Virtual Account)
            </p>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.keys(bankLogos).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    setBank(b);
                    setPaymentMethod("BANK");
                  }}
                  className={cn(
                    `p-4 rounded-xl border transition-all duration-300 text-center w-full`,
                    bank === b
                      ? "bg-teal-500/20 border-teal-300"
                      : "bg-white/5 border-white/20 hover:bg-teal-500/10 hover:border-teal-300/40"
                  )}
                >
                  <img
                    src={bankLogos[b]}
                    className="w-12 h-12 mx-auto object-contain"
                  />
                  <p className="mt-2 uppercase font-semibold text-white/80 tracking-wide text-sm">
                    {b}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* ======================= ACTIONS ======================= */}
          <div className="flex justify-between pt-6 border-t border-white/10">
            <button
              onClick={() => setStep(3)}
              className="px-6 py-3 bg-gray-600 rounded-xl hover:bg-gray-500 transition"
            >
              ◀ Kembali
            </button>

            <button
              onClick={submitAll}
              disabled={!paymentMethod}
              className={cn(
                `px-6 py-3 rounded-xl font-semibold transition`,
                paymentMethod
                  ? "bg-teal-500 hover:bg-teal-400"
                  : "bg-gray-600 opacity-50 cursor-not-allowed"
              )}
            >
              {paymentMethod === "QRIS"
                ? "Buat & Tampilkan QRIS Pembayaran ➜"
                : "Kirim & Buat Virtual Account ➜"}
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
