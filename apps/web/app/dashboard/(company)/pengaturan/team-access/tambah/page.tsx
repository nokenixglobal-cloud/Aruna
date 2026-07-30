// ======================================================================
// apps\web\app\dashboard\(company)\pengaturan\team-access\tambah\page.tsx
// ======================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  UserPlus,
  Shield,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import axios from "@/lib/axios";

/* ================= TYPES ================= */

type TeamRole = "tenant_admin" | "staff";

type Jabatan = {
  id: string;
  name: string;
  level: number;
  is_active: boolean;
};

type MenuItem = {
  id: string;
  label: string;
  key: string;
  module?: string;
  permission_key: string;

  parent_key?: string

  order_number?: number
  is_base_menu?: boolean

  children?: MenuItem[];
};

type Manpower = {
  id: string;
  nama: string;
  email: string;
  jabatan_id?: string;
  no_hp?: string;
  unit_name?: string;
};

/* ================= PAGE ================= */

export default function TambahAnggotaPage() {
  const router = useRouter();

  const [jabatans, setJabatans] = useState<Jabatan[]>([]);
  const [menuTree, setMenuTree] = useState<MenuItem[]>([]);
  const [openMenu, setOpenMenu] = useState<Record<string, boolean>>({});
  const [openSubMenu, setOpenSubMenu] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [manpowers, setManpowers] = useState<Manpower[]>([]);
  const [units, setUnits] = useState<any[]>([]);

  const [form, setForm] = useState<{
    manpower_id: string;
    name: string;
    email: string;
    jabatan_id: string;
    role: TeamRole;
    permissions: string[];
  }>({
    manpower_id: "",
    name: "",
    email: "",
    jabatan_id: "",
    role: "staff",
    permissions: [],
  });

  /* ================= LOAD DATA MANPOWER ================= */
  useEffect(() => {
    axios.get("/company-hrd/manpower")
      .then(res => setManpowers(res.data ?? []))
      .catch(() => setManpowers([]));
  }, []);

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    axios.get("/company-hrd/jabatan")
      .then(res => setJabatans(res.data ?? []))
      .catch(() => setJabatans([]));
  }, []);

  useEffect(() => {
    const loadMenuAndCompany = async () => {
      try {
        // ================= AMBIL MENU =================
        const menuRes = await axios.get("/menus/sidebar");
        const menuData = menuRes.data ?? [];

        setMenuTree(menuData); // ⬅️ TIDAK DIUTAK-ATIK LAGI

        // ================= AMBIL COMPANY + UNITS =================
        const companyRes = await axios.get("/core/company/me");
        const company = companyRes.data?.data ?? {};
        const userUnits = company.units ?? [];

        setUnits(userUnits); // ⬅️ SIMPAN UNTUK RENDER LABEL SAJA

      } catch (err) {
        console.error("LOAD MENU ERROR:", err);
        setMenuTree([]);
        setUnits([]);
      }
    };

    loadMenuAndCompany();
  }, []);

  /* ================= HELPERS ================= */
  const togglePermission = (key: string, checked: boolean) => {
    setForm((prev) => {
      let updated = [...prev.permissions];

      if (checked) {
        if (!updated.includes(key)) {
          updated.push(key);
        }
      } else {
        updated = updated.filter((p) => p !== key);
      }

      return {
        ...prev,
        permissions: updated,
      };
    });
  };

  const toggleMenuOpen = (id: string) => {
    setOpenMenu(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const hasSelectedChild = (menu: MenuItem) => {
    const childKeys = menu.children?.map(c => c.permission_key) ?? [];
    return childKeys.some(k => form.permissions.includes(k));
  };

  const changeJabatan = (id: string) => {
    const jab = jabatans.find(j => j.id === id);
    if (!jab) return;

    const role: TeamRole = jab.level <= 2 ? "tenant_admin" : "staff";

    setForm(prev => ({
      ...prev,
      jabatan_id: id,
      role,
    }));
  };

  const submitForm = async () => {
    if (!form.manpower_id) {
      alert("Silakan pilih Man Power terlebih dahulu.");
      return;
    }

    if (!form.jabatan_id) {
      alert("Man Power belum memiliki jabatan. Silakan atur jabatan terlebih dahulu di HRD.");
      return;
    }

    try {
      setLoading(true);
      await axios.post("/company-hrd/team", {
        manpower_id: form.manpower_id,
        jabatan_id: form.jabatan_id,
        role: form.role,
        permissions: form.permissions ?? [],
      });

      router.push("/dashboard/pengaturan/team-access");
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan anggota tim.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  }, [form.permissions]);
    const renderMenuChildren = (menus: MenuItem[], depth = 0, parentKey?: string) => {
      return menus.map((child) => {
        const isOpen = openSubMenu[child.id] ?? false;
        const hasChildren = child.children && child.children.length > 0;

        return (
          <div key={child.id} className="space-y-2">
            <div
              className="flex items-center gap-0 text-sm cursor-pointer"
              style={{ paddingLeft: depth * 18 }}
            >
          <CheckboxFilterItem
            label=""
            checked={
              form.permissions.includes(child.permission_key) ||
              (child.children?.some((cc) =>
                form.permissions.includes(cc.permission_key)
              ) ?? false)
            }
            onChange={(checked) => {
              setForm((prev) => {
            let updated = [...prev.permissions];

            const childKeys =
              child.children?.map((cc) => cc.permission_key) ?? [];

            if (checked) {
              updated.push(child.permission_key);

              if (parentKey) {
                updated.push(parentKey);
              }

              updated = [...new Set([...updated, ...childKeys])];
            } else {
              updated = updated.filter(
                (p) =>
                  p !== child.permission_key &&
                  !childKeys.includes(p)
              );
            }

            return {
              ...prev,
              permissions: updated,
            };
          });
        }}
      />

          <div
            className="flex items-center gap-2"
            onClick={() => {
              if (!hasChildren) return;
              setOpenSubMenu((prev) => ({
                ...prev,
                [child.id]: !prev[child.id],
              }));
            }}
          >
            {hasChildren &&
              (isOpen
                ? <ChevronDown size={14}/>
                : <ChevronRight size={14}/>
              )}
            <span>{child.label}</span>
          </div>
        </div>

        {isOpen && hasChildren && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pl-4">
            {renderMenuChildren(child.children ?? [], depth + 1)}
          </div>
        )}

      </div>
    );
  });
};

  /* ================= RENDER ================= */
  return (
    <div className="px-4 pb-28 space-y-8">

      <PageHeader
        title="Tambah Anggota Tim"
        subtitle="Kelola hak akses dengan struktur yang terkontrol"
        icon={<UserPlus size={26} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={<ArrowLeft size={16} />}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= DATA DASAR ================= */}
      <GlassCard className="space-y-6">
        <ActionBar title="Profil Anggota" />

        <div className="grid md:grid-cols-3 gap-6 items-start">

          {/* ================= PILIH MANPOWER ================= */}
          <div className="md:col-span-1">
            <SelectDropdown
              label="Pilih Man Power"
              value={form.manpower_id}
              onChange={(id) => {
                const selected = manpowers.find((m) => m.id === String(id));
                if (!selected) return;

                setForm((prev) => {
                  const jab = jabatans.find(
                    (j) => j.id === (selected.jabatan_id ?? "")
                  );

                  const role: TeamRole =
                    jab && jab.level <= 2 ? "tenant_admin" : "staff";

                  return {
                    ...prev,
                    manpower_id: selected.id,
                    name: selected.nama,
                    email: selected.email,
                    jabatan_id: selected.jabatan_id ?? "",
                    role,
                  };
                });
              }}
              options={[
                { label: "Pilih Man Power", value: "" },
                ...manpowers.map((m) => ({
                  label: m.nama,
                  value: m.id,
                })),
              ]}
            />
          </div>

          {/* ================= IDENTITAS ================= */}
          <div className="md:col-span-2">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 
                            bg-slate-50 dark:bg-slate-800/40 p-6 h-full">
              {!form.manpower_id && (
                <div className="text-slate-400 text-sm">
                  Pilih Man Power terlebih dahulu
                </div>
              )}
              {form.manpower_id && (() => {
                const selected = manpowers.find(m => m.id === form.manpower_id);
                const jab = jabatans.find(j => j.id === form.jabatan_id);
                if (!selected) return null;
                return (
                  <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 text-sm">

                    {/* EMAIL */}
                    <div>
                      <div className="text-xs text-slate-500 mb-1">Email</div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {selected.email || "-"}
                      </div>
                    </div>

                    {/* NO HP */}
                    <div>
                      <div className="text-xs text-slate-500 mb-1">No. HP</div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {selected.no_hp || "-"}
                      </div>
                    </div>

                    {/* PENEMPATAN */}
                    <div>
                      <div className="text-xs text-slate-500 mb-1">Penempatan</div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {selected.unit_name || "Belum ditentukan"}
                      </div>
                    </div>

                    {/* JABATAN + LEVEL */}
                    <div>
                      <div className="text-xs text-slate-500 mb-1">Jabatan</div>
                      {jab ? (
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {jab.name}
                          </span>
                          <span
                            className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                              jab.level <= 2
                                ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                                : "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400"
                            }`}
                          >
                            Level {jab.level}
                          </span>
                        </div>
                      ) : (
                        <div className="text-slate-400">
                          Belum tersedia
                        </div>
                      )}
                    </div>

                  </div>
                );
              })()}

            </div>
          </div>

        </div>
      </GlassCard>

      {/* ================= PERMISSION ACCORDION ================= */}
      <div className="space-y-5">
        <ActionBar
          title="Hak Akses Sistem"
          icon={<Shield size={20} />}
        />
        {menuTree.map(menu => {
          const isOpen = openMenu[menu.id] ?? false;
          const hasChildSelected = hasSelectedChild(menu);

          return (
            <GlassCard
              key={menu.id}
              className={`transition ${
                hasChildSelected
                  ? "border-green-500/40 ring-1 ring-green-500/20"
                  : ""
              }`}
            >
              {/* HEADER */}
              <div className="flex items-center justify-between">
                <div
                  onClick={() => toggleMenuOpen(menu.id)}
                  className={`flex items-center gap-3 font-semibold text-lg cursor-pointer ${
                    menu.is_base_menu
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-orange-600 dark:text-orange-400"
                  }`}
                >
                {isOpen
                  ? <ChevronDown size={18} />
                  : <ChevronRight size={18} />
                }

                <span
                  className={`opacity-60 font-semibold ${
                    menu.is_base_menu
                      ? "text-emerald-500"
                      : "text-orange-500"
                  }`}
                >
                  {menu.order_number}.
                </span>
                {(() => {
                  if (!units?.length) return menu.label;

                  const unit = units.find((u: any) =>
                    u.bidang_usaha?.[0]?.nama
                      ?.toLowerCase()
                      .replace(/ & /g, "-")
                      .replace(/ /g, "-")
                      .includes(menu.module?.toLowerCase())
                  );

                  return unit?.unit_name ?? menu.label;
                })()}

                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    menu.is_base_menu
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                      : "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300"
                  }`}
                >
                  {menu.is_base_menu ? "BaseMenu" : "Menu Pilihan"}
                </span>
                </div>

              <CheckboxFilterItem
                label=""
                checked={
                  (
                    form.permissions.includes(menu.permission_key) ||
                    menu.children?.some((c) =>
                      form.permissions.includes(c.permission_key) ||
                      c.children?.some((cc) =>
                        form.permissions.includes(cc.permission_key)
                      )
                    )
                  ) ?? false
                }
                onChange={(checked) => {
                  if (!menu.children || menu.children.length === 0) {
                    togglePermission(menu.permission_key, checked);
                    return;
                  }
                  const childKeys = menu.children.flatMap((c) => [
                    c.permission_key,
                    ...(c.children?.map((cc) => cc.permission_key) ?? []),
                  ]);

                  setForm((prev) => {
                    let updated = [...prev.permissions];

                    if (checked) {
                      updated = [...new Set([...updated, ...childKeys])];
                    } else {
                      updated = updated.filter(
                        (p) => !childKeys.includes(p)
                      );
                    }

                    return { ...prev, permissions: updated };
                  });
                }}
              />
              </div>

                {/* SUBMENU */}
                {/* SUBMENU */}
                {isOpen && menu.children && (
                  <div className="mt-4 pl-4 space-y-2">
                    {renderMenuChildren(menu.children)}
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>

      {/* ================= ACTION ================= */}
      <div className="flex justify-end gap-3 pt-8 border-t border-gray-200 dark:border-slate-700">
        <ActionButton
          variant="secondary"
          onClick={() => router.back()}
        >
          Batal
        </ActionButton>

        <ActionButton
          onClick={submitForm}
          disabled={loading || !form.manpower_id}
        >
          {loading ? "Memproses..." : "Simpan & Kirim Undangan"}
        </ActionButton>
      </div>
    </div>
  );
}