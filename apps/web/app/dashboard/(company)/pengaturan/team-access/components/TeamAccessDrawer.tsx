//======================================================================
// apps\web\app\dashboard\(company)\pengaturan\team-access\components\TeamAccessDrawer.tsx
//======================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Building2,
  ChevronDown,
  ChevronRight,
  KeyRound,
  Save,
  Search,
  Shield,
  Store,
  UserRound,
  X,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

import type {
  CompanyRole,
  CreateTeamAccessPayload,
  TeamAccessDrawerMode,
  TeamAccessDrawerTarget,
  TeamAccessMenu,
  TeamAccessPermissionConfig,
  TeamAccessUnitMenuGroup,
  UpdateTeamAccessPayload,
} from "../types/teamAccess";


/* ============================================================
   PROPS
============================================================ */

interface Props {
  open: boolean;

  mode: TeamAccessDrawerMode;

  target: TeamAccessDrawerTarget | null;

  menus: TeamAccessMenu[];

  unitGroups: TeamAccessUnitMenuGroup[];

  companyRoles: CompanyRole[];

  loading?: boolean;

  rolesLoading?: boolean;

  menusLoading?: boolean;

  onClose: () => void;

  onSubmit: (
    payload:
      | CreateTeamAccessPayload
      | UpdateTeamAccessPayload,
  ) => Promise<void>;
}


/* ============================================================
   COMPONENT
============================================================ */

export default function TeamAccessDrawer({
  open,
  mode,
  target,
  menus,
  unitGroups,
  companyRoles,
  loading = false,
  rolesLoading = false,
  menusLoading = false,
  onClose,
  onSubmit,
}: Props) {

  const [permissions, setPermissions] =
    useState<string[]>([]);

  const [openMenus, setOpenMenus] =
    useState<Record<string, string>>({});
  const [openUnitGroup, setOpenUnitGroup] = useState<string | null>(null);
  const [unitSearch, setUnitSearch] = useState("");

  useEffect(() => {
    if (!open) return;
    setOpenMenus({});
    setOpenUnitGroup(null);
    setUnitSearch("");
  }, [open]);


  /* ==========================================================
     TARGET
  ========================================================== */

  const manpower =
    target?.manpower ?? null;

  const group =
    target?.group ?? null;

  const isCreate =
    mode === "create";


  /* ==========================================================
     TITLE
  ========================================================== */

  const title =
    isCreate
      ? "Berikan Akses"
      : "Edit Akses";

  const subtitle =
    isCreate
      ? "Ajukan role dan izin menu karyawan untuk disetujui"
      : "Ajukan perubahan role dan izin menu untuk persetujuan";


  /* ==========================================================
     ROLE OTOMATIS BERDASARKAN JABATAN
  ========================================================== */

  const assignedCompanyRole =
    useMemo(() => {

      const byJabatanId = companyRoles.find(
        role => role.is_active && role.jabatan_id && role.jabatan_id === manpower?.jabatan_id,
      );
      if (byJabatanId) return byJabatanId;

      const jabatanName =
        manpower?.jabatan_name
          ?.trim()
          .toLowerCase();

      if (!jabatanName) {
        return null;
      }

      return (
        companyRoles.find(
          role =>
            role.is_active &&
            role.name?.trim().toLowerCase() ===
              jabatanName,
        ) ?? null
      );

    }, [
      companyRoles,
      manpower?.jabatan_id,
      manpower?.jabatan_name,
    ]);


  /* ==========================================================
     INITIALIZE
  ========================================================== */

  useEffect(() => {

    if (!open || !manpower) {
      return;
    }

    const currentPermissions = manpower.permissions ?? [];
    const scopedUnitGroups = unitGroups.map((unit) => ({
      ...unit,
      menus: scopeUnitPermissionKeys(unit.menus, unit.unit_id),
    }));
    const availablePermissionKeys = new Set([
      ...menus.flatMap(collectPermissionKeys),
      ...scopedUnitGroups.flatMap((unit) => unit.menus.flatMap(collectPermissionKeys)),
    ]);
    const selectedKeys = currentPermissions.map((permission) =>
      permission.scope === "unit" && permission.unit_uuid
        ? toUnitPermissionKey(permission.unit_uuid, permission.feature_key)
        : permission.feature_key,
    );
    setPermissions([...new Set(selectedKeys.filter((value) => availablePermissionKeys.has(value)))]);


  }, [
    open,
    manpower,
    menus,
    unitGroups,
  ]);


  /* ==========================================================
     PERMISSION STATE
  ========================================================== */

  const permissionCount =
    permissions.length;

  const selectedMenuKeys =
    useMemo(
      () =>
        new Set(permissions),
      [permissions],
    );

  const companyMenus = useMemo(
    () => filterMenuTreeByScope(menus, "company"),
    [menus],
  );
  const unitMenuGroups = useMemo(
    () => unitGroups.map((unit) => ({
      ...unit,
      menus: scopeUnitPermissionKeys(unit.menus, unit.unit_id),
    })),
    [unitGroups],
  );
  const filteredUnitMenuGroups = useMemo(() => {
    const query = unitSearch.trim().toLocaleLowerCase("id-ID");
    return query
      ? unitMenuGroups.filter((unit) => unit.unit_name.toLocaleLowerCase("id-ID").includes(query))
      : unitMenuGroups;
  }, [unitMenuGroups, unitSearch]);


  /* ==========================================================
     FORM READY
  ========================================================== */

  const formReady =
    Boolean(
      manpower?.manpower_id &&
      assignedCompanyRole?.id,
    );


  /* ==========================================================
     CLOSE
  ========================================================== */

  const handleClose = () => {

    if (loading) {
      return;
    }

    onClose();
  };


  /* ==========================================================
     TOGGLE MENU
  ========================================================== */

  const toggleMenu = (groupId: string, parentId: string, id: string) => {
    const accordionKey = `${groupId}:${parentId}`;
    setOpenMenus((previous) => ({
      ...previous,
      [accordionKey]: previous[accordionKey] === id ? "" : id,
    }));
  };

  const toggleUnitGroup = (unitId: string) => {
    if (openUnitGroup === unitId) {
      setOpenUnitGroup(null);
      return;
    }
    setOpenMenus((previous) => Object.fromEntries(
      Object.entries(previous).filter(([key]) => !key.startsWith("unit:")),
    ));
    setOpenUnitGroup(unitId);
  };


  /* ==========================================================
     TOGGLE PERMISSION
  ========================================================== */

  const togglePermission = (
    permissionKey: string,
    checked: boolean,
  ) => {

    if (!permissionKey) {
      return;
    }

    setPermissions(prev => {

      if (checked) {
        return Array.from(
          new Set([
            ...prev,
            permissionKey,
          ]),
        );
      }

      return prev.filter(
        permission =>
          permission !== permissionKey,
      );
    });
  };


  /* ==========================================================
     TOGGLE MENU + CHILDREN
  ========================================================== */

  const toggleMenuPermissions = (
    menu: TeamAccessMenu,
    checked: boolean,
  ) => {

    const keys =
      collectPermissionKeys(menu);

    if (!keys.length) {
      return;
    }

    setPermissions(prev => {

      if (checked) {
        return Array.from(
          new Set([
            ...prev,
            ...keys,
          ]),
        );
      }

      return prev.filter(
        permission =>
          !keys.includes(permission),
      );
    });
  };


  /* ==========================================================
     SUBMIT
  ========================================================== */

  const handleSubmit = async () => {

    if (!manpower?.manpower_id) {
      return;
    }

    if (!assignedCompanyRole?.id) {
      return;
    }

    const permissionConfig: TeamAccessPermissionConfig = {
      company: permissions.filter((key) => !key.startsWith("@@unit:")),
      units: unitMenuGroups.map((unit) => ({
        unit_id: unit.unit_id,
        unit_name: unit.unit_name,
        permission_keys: permissions
          .filter((key) => key.startsWith(`@@unit:${unit.unit_id}:`))
          .map((key) => key.slice(`@@unit:${unit.unit_id}:`.length)),
      })),
    };


    /* ========================================================
       CREATE
    ======================================================== */

    if (isCreate) {
      const payload:
        CreateTeamAccessPayload = {
        manpower_id:
          manpower.manpower_id,

        jabatan_id:
          manpower.jabatan_id ?? null,

        company_role_id:
          assignedCompanyRole.id,

        permissions: permissionConfig,
      };

      await onSubmit(payload);

      return;
    }


    /* ========================================================
       UPDATE
    ======================================================== */

    const payload:
      UpdateTeamAccessPayload = {
      manpower_id:
        manpower.manpower_id,

      jabatan_id:
        manpower.jabatan_id ?? null,

      company_role_id:
        assignedCompanyRole.id,

      permissions: permissionConfig,
    };

    await onSubmit(payload);
  };


  /* ==========================================================
     FOOTER
  ========================================================== */

  const footer = (
    <div
      className="
        flex
        items-center
        justify-end
        gap-2
      "
    >

      <ActionButton
        variant="secondary"
        onClick={handleClose}
        disabled={loading}
      >
        Batal
      </ActionButton>

      <ActionButton
        icon={Save}
        onClick={handleSubmit}
        disabled={
          loading ||
          rolesLoading ||
          !formReady
        }
      >
        {loading
          ? "Mengajukan..."
          : isCreate
            ? "Ajukan Akses"
            : "Ajukan Perubahan"}
      </ActionButton>

    </div>
  );


  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      size="lg"
      showClose={false}
      closeOnOverlayClick={!loading}
      closeOnEscape={!loading}
      footer={footer}
      contentClassName="
        px-5
        py-5
        sm:px-6
      "
    >

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div
        className="
          -mx-5
          -mt-5
          mb-5
          flex
          shrink-0
          items-center
          justify-between
          border-b
          border-[var(--border-soft)]
          bg-[var(--card)]
          px-5
          py-4
          sm:-mx-6
          sm:px-6
        "
      >

        <div
          className="
            flex
            min-w-0
            items-center
            gap-3
          "
        >

          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            {isCreate ? (
              <KeyRound size={19} />
            ) : (
              <Shield size={19} />
            )}
          </div>

          <div className="min-w-0">

            <h2
              className="
                truncate
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              {title}
            </h2>

            <p
              className="
                mt-0.5
                truncate
                text-xs
                text-[var(--text-soft)]
              "
            >
              {subtitle}
            </p>

          </div>

        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleClose}
          aria-label="Tutup"
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            text-[var(--text-soft)]
            transition
            hover:bg-[var(--brand-primary-soft)]
            hover:text-[var(--primary)]
            focus:outline-none
            focus:ring-2
            focus:ring-[var(--primary)]
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <X size={18} />
        </button>

      </div>


      {/* ======================================================
          CONTENT
      ====================================================== */}

      <div className="space-y-5">

        {/* ====================================================
            EMPLOYEE
        ==================================================== */}

        <GlassCard className="p-4">

          <div
            className="
              flex
              items-start
              gap-3
            "
          >

            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--surface-soft)]
                text-[var(--text-soft)]
              "
            >
              <UserRound size={18} />
            </div>

            <div
              className="
                min-w-0
                flex-1
              "
            >

              <div
                className="
                  flex
                  min-w-0
                  flex-wrap
                  items-center
                  gap-2
                "
              >

                <p
                  className="
                    truncate
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  {manpower?.nama || "-"}
                </p>

                {!manpower?.has_account && (
                  <span
                    className="
                      rounded-full
                      border
                      border-[var(--warning)]
                      bg-[var(--warning)]/10
                      px-2
                      py-0.5
                      text-[9px]
                      font-semibold
                      text-[var(--warning)]
                    "
                  >
                    Belum Ada Akun
                  </span>
                )}

              </div>

              <p
                className="
                  mt-0.5
                  truncate
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                {manpower?.email || "-"}
              </p>

              <div
                className="
                  mt-2
                  flex
                  flex-wrap
                  gap-x-4
                  gap-y-1
                  text-[11px]
                  text-[var(--text-soft)]
                "
              >

                <span>
                  {manpower?.jabatan_name ||
                    "Belum ada jabatan"}
                </span>

                <span>
                  {group?.name ||
                    manpower?.penempatan_name ||
                    "-"}
                </span>

                {manpower?.no_hp && (
                  <span>
                    {manpower.no_hp}
                  </span>
                )}

              </div>

            </div>

          </div>

        </GlassCard>


        {/* ====================================================
            ACCOUNT
        ==================================================== */}

        <section className="space-y-3">

          <div>

            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Akun & Role
            </h3>

            <p
              className="
                mt-0.5
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              Role otomatis mengikuti jabatan
              karyawan.
            </p>

          </div>

          <GlassCard
            className="
              space-y-4
              p-4
            "
          >

            {/* ROLE */}

            <div>

              <label
                className="
                  mb-1.5
                  block
                  text-xs
                  font-medium
                  text-[var(--text-soft)]
                "
              >
                Role
              </label>

              {rolesLoading ? (

                <div
                  className="
                    flex
                    h-10
                    w-full
                    items-center
                    rounded-xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    px-3
                    text-xs
                    text-[var(--text-muted)]
                  "
                >
                  Memuat role...
                </div>

              ) : !assignedCompanyRole ? (

                <div
                  className="
                    rounded-xl
                    border
                    border-[var(--warning)]
                    bg-[var(--warning)]/5
                    px-3
                    py-2.5
                    text-xs
                    text-[var(--warning)]
                  "
                >
                  Role untuk jabatan{" "}
                  {manpower?.jabatan_name || "ini"}{" "}
                  belum tersedia.
                </div>

              ) : (

                <div
                  className="
                    rounded-xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    px-3
                    py-3
                  "
                >

                  <div
                    className="
                      flex
                      items-center
                      justify-between
                      gap-3
                    "
                  >

                    <p
                      className="
                        text-sm
                        font-semibold
                        text-[var(--fg)]
                      "
                    >
                      {assignedCompanyRole.name}
                    </p>

                    <span
                      className="
                        shrink-0
                        rounded-full
                        border
                        border-[var(--success)]
                        bg-[var(--success)]/10
                        px-2
                        py-0.5
                        text-[9px]
                        font-semibold
                        text-[var(--success)]
                      "
                    >
                      Otomatis
                    </span>

                  </div>

                  <p
                    className="
                      mt-1
                      text-[10px]
                      leading-relaxed
                      text-[var(--text-soft)]
                    "
                  >
                    {assignedCompanyRole.description ||
                      "Role Company untuk jabatan ini."}
                  </p>

                </div>

              )}

            </div>


          </GlassCard>

        </section>


        {/* ====================================================
            MENU ACCESS
        ==================================================== */}

        <section className="space-y-3">

          <div
            className="
              flex
              items-end
              justify-between
              gap-3
            "
          >

            <div>

              <h3
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Hak Akses Menu
              </h3>

              <p
                className="
                  mt-0.5
                  text-[11px]
                  text-[var(--text-soft)]
                "
              >
                Izin Company berlaku di tingkat perusahaan; izin Unit tersimpan terpisah untuk setiap unit.
              </p>

            </div>

            <span
              className="
                shrink-0
                rounded-full
                border
                border-[var(--primary)]
                bg-[var(--brand-primary-soft)]
                px-2.5
                py-1
                text-[10px]
                font-semibold
                text-[var(--primary)]
              "
            >
              {permissionCount} akses
            </span>

          </div>


          {menusLoading ? (

            <GlassCard className="p-5">

              <div
                className="
                  flex
                  items-center
                  justify-center
                  gap-2
                  text-xs
                  text-[var(--text-muted)]
                "
              >

                <div
                  className="
                    h-4
                    w-4
                    animate-spin
                    rounded-full
                    border-2
                    border-[var(--border-soft)]
                    border-t-[var(--primary)]
                  "
                />

                Memuat menu akses...

              </div>

            </GlassCard>

          ) : menus.length === 0 && unitMenuGroups.length === 0 ? (

            <GlassCard
              className="
                p-5
                text-center
              "
            >

              <Shield
                size={28}
                className="
                  mx-auto
                  text-[var(--text-muted)]
                "
              />

              <p
                className="
                  mt-2
                  text-sm
                  font-medium
                  text-[var(--text-soft)]
                "
              >
                Tidak ada menu tersedia
              </p>

              <p
                className="
                  mt-1
                  text-[11px]
                  text-[var(--text-muted)]
                "
              >
                Belum ada menu Company atau Unit Usaha yang tersedia
                untuk perusahaan ini.
              </p>

            </GlassCard>

          ) : (

            <div className="space-y-3">
              <PermissionGroup
                scope="company"
                groupId="company"
                title="Menu Company"
                description="Fitur pada tingkat perusahaan"
                menus={companyMenus}
                selectedKeys={selectedMenuKeys}
                openMenus={openMenus}
                onToggleOpen={toggleMenu}
                onTogglePermission={togglePermission}
                onToggleMenuPermissions={toggleMenuPermissions}
              />
              {unitMenuGroups.length > 10 && (
                <label className="flex h-10 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] px-3 text-[var(--text-muted)] focus-within:border-[var(--primary)] focus-within:ring-2 focus-within:ring-[var(--primary)]/10">
                  <Search size={15} className="shrink-0" />
                  <input
                    type="search"
                    value={unitSearch}
                    onChange={(event) => setUnitSearch(event.target.value)}
                    placeholder="Cari nama unit usaha..."
                    className="h-full min-w-0 flex-1 bg-transparent text-xs text-[var(--fg)] outline-none placeholder:text-[var(--text-muted)]"
                    aria-label="Cari unit usaha"
                  />
                </label>
              )}
              {filteredUnitMenuGroups.length === 0 && unitSearch.trim() ? (
                <p className="rounded-xl border border-dashed border-[var(--border-soft)] px-3 py-4 text-center text-[11px] text-[var(--text-muted)]">
                  Unit dengan nama “{unitSearch.trim()}” tidak ditemukan.
                </p>
              ) : filteredUnitMenuGroups.map((unit) => (
                <PermissionGroup
                  key={unit.unit_id}
                  scope="unit"
                  groupId={`unit:${unit.unit_id}`}
                  title={unit.unit_name}
                  description="Akses menu khusus untuk unit ini"
                  menus={unit.menus}
                  selectedKeys={selectedMenuKeys}
                  openMenus={openMenus}
                  onToggleOpen={toggleMenu}
                  onTogglePermission={togglePermission}
                  onToggleMenuPermissions={toggleMenuPermissions}
                  collapsible
                  expanded={openUnitGroup === unit.unit_id}
                  onToggleGroup={() => toggleUnitGroup(unit.unit_id)}
                />
              ))}
            </div>

          )}

        </section>

      </div>

    </Drawer>
  );
}


/* ============================================================
   PERMISSION NODE
============================================================ */

function PermissionNode({
  menu,
  depth,
  groupId,
  parentId,
  selectedKeys,
  openMenus,
  onToggleOpen,
  onTogglePermission,
  onToggleMenuPermissions,
}: {
  menu: TeamAccessMenu;

  depth: number;

  groupId: string;

  parentId: string;

  selectedKeys: Set<string>;

  openMenus: Record<string, string>;

  onToggleOpen: (
    groupId: string,
    parentId: string,
    id: string,
  ) => void;

  onTogglePermission: (
    permissionKey: string,
    checked: boolean,
  ) => void;

  onToggleMenuPermissions: (
    menu: TeamAccessMenu,
    checked: boolean,
  ) => void;
}) {

  const hasChildren =
    Boolean(menu.children?.length);

  const accordionKey = `${groupId}:${parentId}`;
  const isOpen = openMenus[accordionKey] === menu.id;

  const permissionKeys =
    collectPermissionKeys(menu);

  const selectedCount =
    permissionKeys.filter(
      key =>
        selectedKeys.has(key),
    ).length;

  const checked =
    permissionKeys.length > 0 &&
    selectedCount ===
      permissionKeys.length;

  const partiallyChecked =
    selectedCount > 0 &&
    selectedCount <
      permissionKeys.length;


  const scopeClass =
    menu.menu_scope === "company" || menu.menu_scope === "both"
      ? `
        border-[var(--primary)]
        bg-[var(--brand-primary-soft)]
        text-[var(--primary)]
      `
      : menu.menu_scope === "unit"
        ? `
          border-[var(--info)]
          bg-[var(--info)]/10
          text-[var(--info)]
        `
        : `
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          text-[var(--text-soft)]
        `;


  return (
    <div
      className="
        overflow-hidden
        rounded-lg
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
      "
    >

      {/* HEADER */}

      <div
        className="
          flex
          min-h-9
          items-center
          gap-1.5
          px-2.5
          py-1
        "
        style={{
          paddingLeft:
            Math.min(
              depth * 16 + 12,
              64,
            ),
        }}
      >

        {hasChildren ? (

          <button
            type="button"
            onClick={() =>
              onToggleOpen(groupId, parentId, menu.id)
            }
            className="
              flex
              h-6
              w-6
              shrink-0
              items-center
              justify-center
              rounded-md
              text-[var(--text-soft)]
              transition
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--primary)]
              focus:outline-none
              focus:ring-2
              focus:ring-[var(--primary)]/20
            "
            aria-label={
              isOpen
                ? "Tutup menu"
                : "Buka menu"
            }
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <ChevronDown size={13} />
            ) : (
              <ChevronRight size={13} />
            )}
          </button>

        ) : (

          <div
            className="
              h-6
              w-6
              shrink-0
            "
          />

        )}


        {/* CHECKBOX */}

        <div className="shrink-0">

          <CheckboxFilterItem
            label=""
            checked={
              checked ||
              partiallyChecked
            }
            indeterminate={partiallyChecked}
            size="sm"
            onChange={checked =>
              onToggleMenuPermissions(
                menu,
                checked,
              )
            }
          />

        </div>


        {/* LABEL */}

        <button
          type="button"
          onClick={() => {

            if (hasChildren) {
              onToggleOpen(groupId, parentId, menu.id);
              return;
            }

            const permissionKey = menu.selection_key ?? menu.permission_key;
            if (permissionKey) {
              onTogglePermission(
                permissionKey,
                !selectedKeys.has(
                  permissionKey,
                ),
              );
            }

          }}
          className="
            min-w-0
            flex-1
            text-left
            focus:outline-none
          "
        >

          <div
            className="
              flex
              min-w-0
              items-center
              gap-1.5
            "
          >

            <span
              className="
                truncate
                text-[13px]
                font-medium
                text-[var(--fg)]
              "
            >
              {menu.label}
            </span>

            {menu.menu_scope && (

              <span
                className={`
                  hidden
                  shrink-0
                  items-center
                  rounded-full
                  border
                  px-1.5
                  py-0.5
                  text-[9px]
                  font-semibold
                  sm:inline-flex
                  ${scopeClass}
                `}
              >
                {menu.menu_scope === "company"
                  ? "Company"
                  : menu.menu_scope === "both"
                    ? "Company & Unit"
                    : menu.menu_scope === "unit"
                      ? "Unit"
                      : "Base"}
              </span>

            )}

          </div>


        </button>


        {/* COUNT */}

        {hasChildren &&
          selectedCount > 0 && (

            <span
              className="
                shrink-0
                rounded-full
                border
                border-[var(--primary)]
                bg-[var(--brand-primary-soft)]
                px-2
                py-0.5
                text-[9px]
                font-semibold
                text-[var(--primary)]
              "
            >
              {selectedCount}
            </span>

          )}

      </div>


      {/* CHILDREN */}

      {isOpen &&
        hasChildren && (

          <div
            className="
              space-y-1
              border-t
              border-[var(--border-soft)]
              px-1.5
              py-1.5
            "
          >

            {menu.children!.map(child => (

              <PermissionNode
                key={child.id}
                menu={child}
                depth={depth + 1}
                groupId={groupId}
                parentId={menu.id}
                selectedKeys={
                  selectedKeys
                }
                openMenus={openMenus}
                onToggleOpen={
                  onToggleOpen
                }
                onTogglePermission={
                  onTogglePermission
                }
                onToggleMenuPermissions={
                  onToggleMenuPermissions
                }
              />

            ))}

          </div>

        )}

    </div>
  );
}


function PermissionGroup({
  scope,
  groupId,
  title,
  description,
  menus,
  selectedKeys,
  openMenus,
  onToggleOpen,
  onTogglePermission,
  onToggleMenuPermissions,
  collapsible = false,
  expanded = true,
  onToggleGroup,
}: {
  scope: "company" | "unit";
  groupId: string;
  title: string;
  description: string;
  menus: TeamAccessMenu[];
  selectedKeys: Set<string>;
  openMenus: Record<string, string>;
  onToggleOpen: (groupId: string, parentId: string, id: string) => void;
  onTogglePermission: (key: string, checked: boolean) => void;
  onToggleMenuPermissions: (menu: TeamAccessMenu, checked: boolean) => void;
  collapsible?: boolean;
  expanded?: boolean;
  onToggleGroup?: () => void;
}) {
  const keys = [...new Set(menus.flatMap(collectPermissionKeys))];

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--surface)]">
      {collapsible ? (
        <button type="button" onClick={onToggleGroup} aria-expanded={expanded} className="flex w-full items-center gap-2.5 bg-[var(--surface-soft)]/60 px-3 py-2.5 text-left transition hover:bg-[var(--surface-soft)]">
          {renderPermissionGroupHeader(scope, title, description, keys, selectedKeys, expanded)}
        </button>
      ) : (
        <div className="flex items-center gap-2.5 border-b border-[var(--border-soft)] bg-[var(--surface-soft)]/60 px-3 py-2.5">
          {renderPermissionGroupHeader(scope, title, description, keys, selectedKeys, collapsible ? expanded : undefined)}
        </div>
      )}
      {expanded && (menus.length ? (
        <div className="space-y-1 p-2">
          {menus.map((menu) => (
            <PermissionNode
              key={`${title}-${menu.id}`}
              menu={menu}
              depth={0}
              groupId={groupId}
              parentId="root"
              selectedKeys={selectedKeys}
              openMenus={openMenus}
              onToggleOpen={onToggleOpen}
              onTogglePermission={onTogglePermission}
              onToggleMenuPermissions={onToggleMenuPermissions}
            />
          ))}
        </div>
      ) : (
        <p className="px-3 py-3 text-[10px] text-[var(--text-muted)]">Belum ada menu yang dikonfigurasi.</p>
      ))}
    </section>
  );
}

function renderPermissionGroupHeader(
  scope: "company" | "unit",
  title: string,
  description: string,
  keys: string[],
  selectedKeys: Set<string>,
  expanded?: boolean,
) {
  return (
    <>
      {expanded !== undefined && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-soft)]">{expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</span>}
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--primary)]">
        {scope === "company" ? <Building2 size={15} /> : <Store size={15} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-[var(--fg)]">{title}</span>
        <span className="block text-[10px] text-[var(--text-muted)]">{description}</span>
      </span>
      <span className="shrink-0 rounded-full border border-[var(--border-soft)] px-2 py-0.5 text-[9px] font-semibold text-[var(--text-soft)]">
        {keys.filter((key) => selectedKeys.has(key)).length}/{keys.length}
      </span>
    </>
  );
}

function filterMenuTreeByScope(menus: TeamAccessMenu[], scope: "company" | "unit"): TeamAccessMenu[] {
  return menus.flatMap((menu) => {
    const key = String(menu.key ?? "").trim().toLowerCase().replace(/_/g, "-");
    const label = String(menu.label ?? "").trim().toLowerCase();
    const route = String(menu.route ?? "").trim().toLowerCase();
    if (key === "employee" || label === "employee" || /(?:^|\/)employee(?:\/|$)/i.test(route)) return [];

    const children = filterMenuTreeByScope(menu.children ?? [], scope);
    const belongsToScope = menu.menu_scope === scope || menu.menu_scope === "both" || (scope === "company" && menu.menu_scope === "base");
    if (!belongsToScope && children.length === 0) return [];

    return [{
      ...menu,
      permission_key: belongsToScope ? menu.permission_key : null,
      menu_scope: belongsToScope ? menu.menu_scope : scope,
      children,
    }];
  });
}

function toUnitPermissionKey(unitId: string, permissionKey: string) {
  return `@@unit:${unitId}:${permissionKey}`;
}

function scopeUnitPermissionKeys(menus: TeamAccessMenu[], unitId: string): TeamAccessMenu[] {
  return menus.map((menu) => ({
    ...menu,
    id: `${unitId}::${menu.id}`,
    selection_key: menu.permission_key ? toUnitPermissionKey(unitId, menu.permission_key) : null,
    children: scopeUnitPermissionKeys(menu.children ?? [], unitId),
  }));
}


/* ============================================================
   COLLECT PERMISSION KEYS
============================================================ */

function collectPermissionKeys(
  menu: TeamAccessMenu,
): string[] {

  const result: string[] = [];

  const key = menu.selection_key ?? menu.permission_key;
  if (key) {
    result.push(
      key,
    );
  }

  if (menu.children?.length) {

    for (const child of menu.children) {
      result.push(
        ...collectPermissionKeys(
          child,
        ),
      );
    }

  }

  return Array.from(
    new Set(result),
  );
}


