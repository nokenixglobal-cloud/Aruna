//============================================================
// D:\aruna\apps\web\app\admin\system-security\menus\page.tsx
//============================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "@/lib/axios";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import StatusPill from "@/components/ui/common/StatusPill";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type MenuType = {
  id: string;
  label: string;
  key: string;                
  permission_key: string;
  route?: string;             
  module?: string;            
  parent_id?: string | null;
  level?: number;            
  group_name?: string;       
  is_base_menu?: boolean;     
  is_visible?: boolean;     
  order_number: number;
  is_active?: boolean;
  company_type?: string | null;
};

export default function SystemMenusPage() {
  const router = useRouter();

  const [menus, setMenus] = useState<MenuType[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= UI STATE ================= */
  const [openMenu, setOpenMenu] = useState<Record<string, boolean>>({});
  const [openFormParent, setOpenFormParent] = useState(false);
  const [openFormChild, setOpenFormChild] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editMenu, setEditMenu] = useState<MenuType | null>(null);

  const [label, setLabel] = useState("");
  const [permissionKey, setPermissionKey] = useState("");
  const [orderNumber, setOrderNumber] = useState(0);
  const [key, setKey] = useState("");
  const [route, setRoute] = useState("");
  const [moduleName, setModuleName] = useState("");
  const [groupName, setGroupName] = useState("sidebar");
  const [isVisible, setIsVisible] = useState(true);  
  const [isBaseMenu, setIsBaseMenu] = useState(true);
  const [companyTypes, setCompanyTypes] = useState<any[]>([]);
  const [companyTypeId, setCompanyTypeId] = useState<string>("");
  const [companyTypeKode, setCompanyTypeKode] = useState<string>("");  

  useEffect(() => {
    axios
      .get("/settings/company-types")
      .then((res) => {
        setCompanyTypes(res.data ?? []);
      })
      .catch(() => setCompanyTypes([]));
  }, []);
    
  /* ================= FETCH ================= */
  useEffect(() => {
    loadMenus();
  }, []);

  const loadMenus = async () => {
    try {
      const res = await axios.get("/admin/system-security/menus");
      setMenus(res.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  /* ================= CRUD ================= */
  const resetForm = () => {
    setLabel("");
    setKey("");
    setPermissionKey("");
    setRoute("");
    setModuleName("");
    setGroupName("sidebar");
    setOrderNumber(0);
  };

  const createMenu = async (parentId?: string | null) => {
    if (!label.trim() || !permissionKey.trim()) return;

    const parent = menus.find((m) => m.id === parentId);

    await axios.post("/admin/system-security/menus", {
      label,
      key,
      permission_key: permissionKey,
      route,
      module: moduleName,
      parent_id: parentId ?? null,
      level: parent ? (parent.level ?? 0) + 1 : 0,
      group_name: parentId ? "submenu" : "sidebar",
      is_base_menu: parentId ? false : isBaseMenu,
      is_visible: isVisible,
      order_number: orderNumber,
      company_type_kode: companyTypeKode || null,
    });

    resetForm();
    setOpenFormParent(false);
    setOpenFormChild(null);
    loadMenus();
  };

  const deleteMenu = async () => {
    if (!deleteId) return;
    await axios.delete(`/admin/system-security/menus/${deleteId}`);
    setDeleteId(null);
    loadMenus();
  };

  const toggleMenu = async (id: string, next: boolean) => {
    await axios.patch(`/admin/system-security/menus/${id}`, {
      is_active: next,
    });
    loadMenus();
  };

  /* ================= GROUPING ================= */
  const parentMenus = useMemo(
    () =>
      menus
        .filter((m) => !m.parent_id)
        .sort((a, b) => a.order_number - b.order_number),
    [menus]
  );

  const childMenus = useMemo(
    () => menus.filter((m) => m.parent_id),
    [menus]
  );

  const getChildren = (id: string) =>
    childMenus
      .filter((c) => c.parent_id === id)
      .sort((a, b) => a.order_number - b.order_number);

/* ================= RECURSIVE RENDER ================= */
const renderChildren = (parentId: string, depth = 1) => {
  const children = getChildren(parentId);

  if (!children.length) return null;

  return (
    <div className="pl-6 space-y-2 border-l border-gray-200 dark:border-slate-700">
      {children.map((child) => {
        const isOpen = Boolean(openMenu[child.id]);

        return (
          <div key={child.id} className="space-y-2">

            <div className="flex items-center gap-3 text-sm py-2">

              <RowActionMenu
                actions={[
                  {
                    label: "Edit",
                    onClick: () => {
                      setEditMenu(child);
                      setLabel(child.label);
                      setKey(child.key);
                      setPermissionKey(child.permission_key);
                      setRoute(child.route || "");
                      setModuleName(child.module || "");
                      setOrderNumber(child.order_number);
                      setOpenFormChild(child.id);
                    },
                  },
                  {
                    label: child.is_active ? "Nonaktifkan" : "Aktifkan",
                    onClick: () =>
                      toggleMenu(child.id, !(child.is_active ?? true)),
                  },
                  {
                    label: "Hapus",
                    danger: true,
                    onClick: () => setDeleteId(child.id),
                  },
                ]}
              />

              <div
                onClick={() =>
                  setOpenMenu((prev) => ({
                    ...prev,
                    [child.id]: !prev[child.id],
                  }))
                }
                className="flex-1 cursor-pointer"
              >
                <div className="font-medium flex items-center gap-2">
                  {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <span className="text-xs opacity-60">
                    {child.order_number}.
                  </span>
                  {child.label}
                </div>

                <div className="text-xs opacity-60">
                  {child.permission_key}
                </div>
              </div>

              <StatusPill active={child.is_active ?? true} />
            </div>

            {isOpen && renderChildren(child.id, depth + 1)}
            {/* TOMBOL TAMBAH SUBMENU UNTUK CHILD */}
            {isOpen && openFormChild !== child.id && (
              <div className="pl-8 pt-2 flex justify-end">
                <ActionButton
                  size="sm"
                  variant="secondary"
                  icon={Plus}
                  onClick={() => {
                    resetForm();
                    setOpenFormChild(child.id);
                  }}
                >
                  Sub Children
                </ActionButton>
              </div>
            )}

            {/* FORM SUBMENU UNTUK CHILD */}
            {openFormChild === child.id && (
              <div className="pl-8 border-t pt-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                  <TextInput
                    label="Sub Children Label"
                    placeholder="Contoh: Detail Aset"
                    value={label}
                    onChange={(value) => setLabel(String(value))}
                  />

                  <TextInput
                    label="Key"
                    placeholder="Contoh: assets.detail"
                    value={key}
                    onChange={(value) => setKey(String(value))}
                  />

                  <TextInput
                    label="Permission Key"
                    value={permissionKey}
                    disabled
                  />

                  <TextInput
                    label="Route"
                    placeholder="/dashboard/assets/detail"
                    value={route}
                    onChange={(value) => setRoute(String(value))}
                  />

                  <TextInput
                    label="Module"
                    placeholder="assets"
                    value={moduleName}
                    onChange={(value) => setModuleName(String(value))}
                  />

                  <TextInput
                    type="number"
                    label="Order Number"
                    value={orderNumber}
                    onChange={(value) => setOrderNumber(Number(value))}
                  />

                </div>

                <div className="flex gap-2">
                  <ActionButton
                    variant="outline"
                    onClick={() => setOpenFormChild(null)}
                  >
                    Tutup
                  </ActionButton>

                  <ActionButton
                    variant="primary"
                    onClick={() =>
                      editMenu
                        ? updateMenu(editMenu.id)
                        : createMenu(child.id)
                    }
                  >
                    {editMenu ? "Update Sub Children" : "Simpan Sub Children"}
                  </ActionButton>
                </div>
              </div>
            )}            

          </div>
        );
      })}
    </div>
  );
};

  /* ================= AUTO GENERATE ================= */
  useEffect(() => {
    if (!key) {
      setPermissionKey("");
      return;
    }

    // normalisasi key
    const normalized = key
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");

    setPermissionKey(normalized);
  }, [key]);


  const updateMenu = async (id: string) => {
    await axios.patch(
      `/admin/system-security/menus/${id}`,
      {
        label,
        key,
        permission_key: permissionKey,
        route,
        module: moduleName,
        order_number: orderNumber,
        is_base_menu: isBaseMenu, // ⬅ TARUH DI SINI
        company_type_id: companyTypeId || null,
      }
    );

    setEditMenu(null);
    resetForm();
    setOpenFormParent(false);
    loadMenus();
  };

  /* ================= UI ================= */
  return (
    <div className="w-full px-6 pb-24 space-y-8">

      <PageHeader
        title="System Menus"
        subtitle="Struktur menu & permission sistem"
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

      {/* CREATE MENU UTAMA */}
      {!openFormParent && (
        <ActionButton
          variant="primary"
          icon={Plus}
          onClick={() => {
            resetForm();
            setOpenFormParent(true);
          }}
        >
          Tambah Menu Utama
        </ActionButton>
      )}

      {openFormParent && (
        <GlassCard className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <SelectPremium
              label="Company Type (Opsional)"
              placeholder="Berlaku untuk semua jika kosong"
              value={companyTypeKode}
              onChange={(val) => setCompanyTypeKode(String(val))}
              options={[
                { label: "Semua Company Type", value: "" },
                ...companyTypes.map((ct: any) => ({
                  label: ct.nama,   
                  value: ct.kode,     
                })),
              ]}
            />         
            <TextInput
              label="Menu Label"
              placeholder="Contoh: Aset & Fasilitas"
              value={label}
              onChange={(v) => setLabel(String(v))}
            />
            <TextInput
              label="Key"
              placeholder="Contoh: assets atau assets.registration"
              value={key}
              onChange={(v) => setKey(String(v))}
            />
            <TextInput
              label="Permission Key"
              value={permissionKey}
              disabled
            />
            <TextInput
              label="Route"
              placeholder="Contoh: /dashboard/assets"
              value={route}
              onChange={(v) => setRoute(String(v))}
            />
            <TextInput
              label="Module"
              placeholder="Contoh: assets"
              value={moduleName}
              onChange={(v) => setModuleName(String(v))}
            />
            <TextInput
              type="number"
              label="Order Number"
              placeholder="Contoh: 1"
              value={orderNumber}
              onChange={(v) => setOrderNumber(Number(v))}
            />
            <CheckboxFilterItem
              label="Base Menu (Tampil di semua tenant)"
              checked={isBaseMenu}
              onChange={(value) => setIsBaseMenu(Boolean(value))}
            />            
          </div>
          <div className="flex gap-3">
            <ActionButton
              variant="outline"
              onClick={() => setOpenFormParent(false)}
            >
              Tutup
            </ActionButton>
            <ActionButton
              variant="primary"
              onClick={() =>
                editMenu
                  ? updateMenu(editMenu.id)
                  : createMenu(null)
              }
            >
              {editMenu ? "Update" : "Simpan"}
            </ActionButton>
          </div>
        </GlassCard>
      )}

      {/* LIST */}
      {loading && (
        <p className="text-sm text-gray-500">
          Memuat menu...
        </p>
      )}

      {!loading && parentMenus.length === 0 && (
        <EmptyState
          title="Belum Ada Menu"
          description="Tambahkan menu utama untuk membangun struktur sistem."
        />
      )}

      <div className="space-y-4">
        {parentMenus.map((parent) => {
          const children = getChildren(parent.id);
          const isOpen = Boolean(openMenu[parent.id]);

          return (
            <GlassCard key={parent.id} className="space-y-4">

              {/* HEADER (CLICK TO TOGGLE) */}
							<div className="flex justify-between items-center">

								{/* KIRI (RowAction + Toggle + Info) */}
								<div className="flex items-start gap-3">

                  <RowActionMenu
                    actions={[
                      {
                        label: "Edit Menu",
                        onClick: () => {
                          setEditMenu(parent);
                          setLabel(parent.label);
                          setKey(parent.key);
                          setPermissionKey(parent.permission_key);
                          setRoute(parent.route || "");
                          setModuleName(parent.module || "");
                          setOrderNumber(parent.order_number);
                          setOpenFormParent(true);
                        },
                      },
                      {
                        label: parent.is_active ? "Nonaktifkan" : "Aktifkan",
                        onClick: () =>
                          toggleMenu(parent.id, !(parent.is_active ?? true)),
                      },
                      {
                        label: "Hapus",
                        danger: true,
                        onClick: () => setDeleteId(parent.id),
                      },
                    ]}
                  />

									<div
										onClick={() =>
											setOpenMenu((prev) => ({
												...prev,
												[parent.id]: !prev[parent.id],
											}))
										}
										className="cursor-pointer select-none"
									>
                    <div
                      className={`flex items-center gap-2 font-semibold text-lg ${
                        parent.is_base_menu
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-orange-600 dark:text-orange-400"
                      }`}
                    >
                      {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                      <span className="mr-1 opacity-60">
                        {parent.order_number}.
                      </span>
                      {parent.label}

                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          parent.is_base_menu
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                            : "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300"
                        }`}
                      >
                        {parent.is_base_menu ? "BaseMenu" : "Menu Pilihan"}
                      </span>
                    </div>

										<div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
											<span>{parent.permission_key}</span>
											<StatusPill active={parent.is_active ?? true} />
										</div>
									</div>
								</div>
							</div>

              {/* CHILDREN */}

              {isOpen && (
                <div className="pl-6 space-y-2 border-l border-gray-200 dark:border-slate-700">

                  {renderChildren(parent.id)}

									{/* TOMBOL TAMBAH SUBMENU DI BAWAH - RATA KANAN */}
									{openFormChild !== parent.id && (
										<div className="pt-3 flex justify-start">
											<ActionButton
												size="sm"
												variant="secondary"
												icon={Plus}
												onClick={() => setOpenFormChild(parent.id)}
											>
												Children
											</ActionButton>
										</div>
									)}

                  {/* FORM SUBMENU */}
                  {openFormChild === parent.id && (
                    <div className="border-t pt-4 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <TextInput
                          label="Submenu Label"
                          placeholder="Contoh: Registrasi Aset"
                          value={label}
                          onChange={(value) => setLabel(String(value))}
                        />

                        <TextInput
                          label="Key"
                          placeholder="Contoh: assets.registration"
                          value={key}
                          onChange={(value) => setKey(String(value))}
                        />

                        <TextInput
                          label="Permission Key"
                          placeholder="Otomatis: assets.registration.read"
                          value={permissionKey}
                          disabled
                        />

                        <TextInput
                          label="Route"
                          placeholder="Contoh: /dashboard/assets/registration"
                          value={route}
                          onChange={(value) => setRoute(String(value))}
                        />

                        <TextInput
                          label="Module"
                          placeholder="Contoh: assets"
                          value={moduleName}
                          onChange={(value) => setModuleName(String(value))}
                        />

                        <TextInput
                          type="number"
                          label="Order Number"
                          placeholder="Contoh: 1"
                          value={orderNumber}
                          onChange={(value) => setOrderNumber(Number(value))}
                        />
                      </div>

                      <div className="flex gap-2">
                        <ActionButton
                          variant="outline"
                          onClick={() =>
                            setOpenFormChild(null)
                          }
                        >
                          Tutup
                        </ActionButton>
                        <ActionButton
                          variant="primary"
                          onClick={() =>
                            editMenu
                              ? updateMenu(editMenu.id)
                              : createMenu(parent.id)
                          }
                        >
                          {editMenu ? "Update Submenu" : "Simpan Submenu"}
                        </ActionButton>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>

      {/* DELETE MODAL */}
      <BaseModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Konfirmasi Hapus Menu"
      >
        <div className="space-y-4">
          <p className="text-sm">
            Menu ini akan dihapus. Jika memiliki
            submenu, semuanya akan ikut terhapus.
          </p>

          <div className="flex justify-end gap-2 pt-4">
            <ActionButton
              variant="outline"
              onClick={() => setDeleteId(null)}
            >
              Batal
            </ActionButton>
            <ActionButton
              variant="destructive"
              onClick={deleteMenu}
            >
              Hapus
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}