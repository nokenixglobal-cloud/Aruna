//======================================================================
// apps\web\app\dashboard\(company)\pengaturan\team-access\hooks\useTeamAccess.ts
//======================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createTeamAccess,
  getCompanyAccessMenus,
  getCompanyRoles,
  getTeamAccess,
  revokeTeamAccess,
  resetTeamPassword,
  toggleTeamAccess,
  updateTeamAccess,
} from "../services/teamAccessService";

import type {
  CompanyRole,
  CreateTeamAccessPayload,
  CreateTeamAccessResponse,
  TeamAccessDrawerMode,
  TeamAccessDrawerTarget,
  TeamAccessErrorState,
  TeamAccessGroup,
  TeamAccessListResponse,
  TeamAccessLoadingState,
  TeamAccessMenu,
  TeamAccessMember,
  TeamAccessMenuResponse,
  TeamAccessUnitMenuGroup,
  UpdateTeamAccessResponse,
  UpdateTeamAccessPayload,
} from "../types/teamAccess";


/* ============================================================
   RETURN TYPE
============================================================ */

interface UseTeamAccessReturn {

  groups: TeamAccessGroup[];

  total: number;

  companyRoles: CompanyRole[];

  loading: TeamAccessLoadingState;

  error: TeamAccessErrorState;

  drawerOpen: boolean;

  drawerMode: TeamAccessDrawerMode;

  drawerTarget:
    | TeamAccessDrawerTarget
    | null;

  drawerMenus: TeamAccessMenu[];
  drawerUnitMenus: TeamAccessUnitMenuGroup[];

  openCreateDrawer: (
    member: TeamAccessMember,
    group: TeamAccessGroup,
  ) => Promise<void>;

  openEditDrawer: (
    member: TeamAccessMember,
    group: TeamAccessGroup,
  ) => Promise<void>;

  closeDrawer: () => void;

  createAccess: (
    payload: CreateTeamAccessPayload,
  ) => Promise<CreateTeamAccessResponse | null>;

  updateAccess: (
    payload: UpdateTeamAccessPayload,
  ) => Promise<UpdateTeamAccessResponse | null>;

  removeAccess: (
    userId: string,
  ) => Promise<boolean>;

  toggleActive: (
    userId: string,
  ) => Promise<boolean>;

  resetPassword: (
    userId: string,
    password: string,
  ) => Promise<boolean>;

  refresh: () => Promise<void>;

  clearError: () => void;
}


/* ============================================================
   ERROR HELPER
============================================================ */

function getErrorMessage(
  error: any,
  fallback: string,
): string {

  return (
    error?.response?.data?.message ??
    error?.response?.data?.error ??
    error?.message ??
    fallback
  );
}


/* ============================================================
   HOOK
============================================================ */

export function useTeamAccess(): UseTeamAccessReturn {

  /* ==========================================================
     DATA
  ========================================================== */

  const [groups, setGroups] =
    useState<TeamAccessGroup[]>([]);

  const [total, setTotal] =
    useState(0);


  /* ==========================================================
     COMPANY ROLES
  ========================================================== */

  const [companyRoles, setCompanyRoles] =
    useState<CompanyRole[]>([]);


  /* ==========================================================
     LOADING
  ========================================================== */

  const [loading, setLoading] =
    useState<TeamAccessLoadingState>({
      list: true,
      menu: false,
      roles: true,
      submit: false,
    });


  /* ==========================================================
     ERROR
  ========================================================== */

  const [error, setError] =
    useState<TeamAccessErrorState>({
      list: null,
      menu: null,
      roles: null,
      submit: null,
    });


  /* ==========================================================
     DRAWER
  ========================================================== */

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const [drawerMode, setDrawerMode] =
    useState<TeamAccessDrawerMode>(
      "create",
    );

  const [drawerTarget, setDrawerTarget] =
    useState<TeamAccessDrawerTarget | null>(
      null,
    );


  /* ==========================================================
     DRAWER MENUS
  ========================================================== */

  const [drawerMenus, setDrawerMenus] =
    useState<TeamAccessMenu[]>([]);
  const [drawerUnitMenus, setDrawerUnitMenus] =
    useState<TeamAccessUnitMenuGroup[]>([]);


  /* ==========================================================
     LOAD TEAM ACCESS
  ========================================================== */

  const load = useCallback(
    async () => {

      setLoading(prev => ({
        ...prev,
        list: true,
      }));

      setError(prev => ({
        ...prev,
        list: null,
      }));

      try {

        const response:
          TeamAccessListResponse =
          await getTeamAccess();

        setGroups(
          Array.isArray(response.groups)
            ? response.groups
            : [],
        );

        setTotal(
          Number(response.total ?? 0),
        );

      } catch (err: any) {

        console.error(
          "[TEAM ACCESS] LOAD ERROR:",
          err,
        );

        setGroups([]);
        setTotal(0);

        setError(prev => ({
          ...prev,
          list: getErrorMessage(
            err,
            "Gagal mengambil data Pengguna & Akses",
          ),
        }));

      } finally {

        setLoading(prev => ({
          ...prev,
          list: false,
        }));

      }

    },
    [],
  );


  /* ==========================================================
     LOAD COMPANY ROLES
  ========================================================== */

  const loadCompanyRoles =
    useCallback(
      async () => {

        setLoading(prev => ({
          ...prev,
          roles: true,
        }));

        setError(prev => ({
          ...prev,
          roles: null,
        }));

        try {

          const response =
            await getCompanyRoles();

          setCompanyRoles(
            Array.isArray(response.roles)
              ? response.roles
              : [],
          );

        } catch (err: any) {

          console.error(
            "[TEAM ACCESS] ROLES ERROR:",
            err,
          );

          setCompanyRoles([]);

          setError(prev => ({
            ...prev,
            roles: getErrorMessage(
              err,
              "Gagal mengambil role Company",
            ),
          }));

        } finally {

          setLoading(prev => ({
            ...prev,
            roles: false,
          }));

        }

      },
      [],
    );


  /* ==========================================================
     INITIAL LOAD
  ========================================================== */

  useEffect(() => {

    void load();
    void loadCompanyRoles();

  }, [
    load,
    loadCompanyRoles,
  ]);


  /* ==========================================================
     LOAD MENUS FOR MANPOWER
  ========================================================== */

  const loadMenus = useCallback(
    async (
      member: TeamAccessMember,
    ) => {

      setLoading(prev => ({
        ...prev,
        menu: true,
      }));

      setError(prev => ({
        ...prev,
        menu: null,
      }));

      setDrawerMenus([]);
      setDrawerUnitMenus([]);

      try {

        const response:
          TeamAccessMenuResponse =
          await getCompanyAccessMenus();


        setDrawerMenus(
          Array.isArray(response.menus)
            ? response.menus
            : [],
        );
        setDrawerUnitMenus(Array.isArray(response.unit_groups) ? response.unit_groups : []);

      } catch (err: any) {

        console.error(
          "[TEAM ACCESS] MENU ERROR:",
          err,
        );

        setDrawerMenus([]);
        setDrawerUnitMenus([]);

        setError(prev => ({
          ...prev,
          menu: getErrorMessage(
            err,
            "Gagal mengambil menu akses",
          ),
        }));

      } finally {

        setLoading(prev => ({
          ...prev,
          menu: false,
        }));

      }

    },
    [],
  );


  /* ==========================================================
     OPEN CREATE DRAWER
  ========================================================== */

  const openCreateDrawer = useCallback(
    async (
      member: TeamAccessMember,
      group: TeamAccessGroup,
    ) => {

      setDrawerMode("create");

      setDrawerTarget({
        manpower: member,
        group,
      });

      setDrawerMenus([]);

      setError(prev => ({
        ...prev,
        menu: null,
        submit: null,
      }));

      setDrawerOpen(true);

      await loadMenus(member);

    },
    [loadMenus],
  );


  /* ==========================================================
     OPEN EDIT DRAWER
  ========================================================== */

  const openEditDrawer = useCallback(
    async (
      member: TeamAccessMember,
      group: TeamAccessGroup,
    ) => {

      setDrawerMode("edit");

      setDrawerTarget({
        manpower: member,
        group,
      });

      setDrawerMenus([]);

      setError(prev => ({
        ...prev,
        menu: null,
        submit: null,
      }));

      setDrawerOpen(true);

      await loadMenus(member);

    },
    [loadMenus],
  );


  /* ==========================================================
     CLOSE DRAWER
  ========================================================== */

  const closeDrawer = useCallback(
    () => {

      setDrawerOpen(false);

      setDrawerTarget(null);

      setDrawerMenus([]);

      setError(prev => ({
        ...prev,
        menu: null,
        submit: null,
      }));

    },
    [],
  );


  /* ==========================================================
     CREATE ACCESS
  ========================================================== */

  const createAccess = useCallback(
    async (
      payload: CreateTeamAccessPayload,
    ): Promise<CreateTeamAccessResponse | null> => {

      setLoading(prev => ({
        ...prev,
        submit: true,
      }));

      setError(prev => ({
        ...prev,
        submit: null,
      }));

      try {

        const result = await createTeamAccess(
          payload,
        );

        await load();

        closeDrawer();

        return result;

      } catch (err: any) {

        console.error(
          "[TEAM ACCESS] CREATE ERROR:",
          err,
        );

        setError(prev => ({
          ...prev,
          submit: getErrorMessage(
            err,
            "Gagal memberikan akses",
          ),
        }));

        return null;

      } finally {

        setLoading(prev => ({
          ...prev,
          submit: false,
        }));

      }

    },
    [
      load,
      closeDrawer,
    ],
  );


  /* ==========================================================
     UPDATE ACCESS
  ========================================================== */

  const updateAccess =
    useCallback(
      async (
        payload: UpdateTeamAccessPayload,
      ): Promise<UpdateTeamAccessResponse | null> => {

        const manpowerId =
          drawerTarget?.manpower?.manpower_id;

        if (!manpowerId) {

          setError(prev => ({
            ...prev,
            submit:
              "Manpower tidak ditemukan",
          }));

          return null;
        }


        setLoading(prev => ({
          ...prev,
          submit: true,
        }));

        setError(prev => ({
          ...prev,
          submit: null,
        }));

        try {

          const result = await updateTeamAccess(
            manpowerId,
            payload,
          );

          await load();

          closeDrawer();

          return result;

        } catch (err: any) {

          console.error(
            "[TEAM ACCESS] UPDATE ERROR:",
            err,
          );

          setError(prev => ({
            ...prev,
            submit: getErrorMessage(
              err,
              "Gagal memperbarui akses",
            ),
          }));

          return null;

        } finally {

          setLoading(prev => ({
            ...prev,
            submit: false,
          }));

        }

      },
      [
        drawerTarget,
        load,
        closeDrawer,
      ],
    );


  /* ==========================================================
     REMOVE ACCESS
  ========================================================== */

  const removeAccess = useCallback(
    async (
      userId: string,
    ): Promise<boolean> => {

      if (!userId) {
        return false;
      }

      setError(prev => ({
        ...prev,
        submit: null,
      }));

      try {

        await revokeTeamAccess(
          userId,
        );

        await load();

        return true;

      } catch (err: any) {

        console.error(
          "[TEAM ACCESS] REMOVE ERROR:",
          err,
        );

        setError(prev => ({
          ...prev,
          submit: getErrorMessage(
            err,
            "Gagal mencabut akses",
          ),
        }));

        return false;

      }

    },
    [load],
  );


  /* ==========================================================
     TOGGLE ACTIVE
  ========================================================== */

  const toggleActive = useCallback(
    async (
      userId: string,
    ): Promise<boolean> => {

      if (!userId) {
        return false;
      }

      setError(prev => ({
        ...prev,
        submit: null,
      }));

      try {

        await toggleTeamAccess(
          userId,
        );

        await load();

        return true;

      } catch (err: any) {

        console.error(
          "[TEAM ACCESS] TOGGLE ERROR:",
          err,
        );

        setError(prev => ({
          ...prev,
          submit: getErrorMessage(
            err,
            "Gagal mengubah status akun",
          ),
        }));

        return false;

      }

    },
    [load],
  );


  /* ==========================================================
     RESET PASSWORD
  ========================================================== */

  const resetPassword = useCallback(
    async (
      userId: string,
      password: string,
    ): Promise<boolean> => {

      if (
        !userId ||
        !password.trim()
      ) {
        return false;
      }

      setError(prev => ({
        ...prev,
        submit: null,
      }));

      try {

        await resetTeamPassword(
          userId,
          password.trim(),
        );

        await load();

        return true;

      } catch (err: any) {

        console.error(
          "[TEAM ACCESS] RESET PASSWORD ERROR:",
          err,
        );

        setError(prev => ({
          ...prev,
          submit: getErrorMessage(
            err,
            "Gagal mengubah password",
          ),
        }));

        return false;

      }

    },
    [load],
  );


  /* ==========================================================
     CLEAR ERROR
  ========================================================== */

  const clearError =
    useCallback(
      () => {

        setError({
          list: null,
          menu: null,
          roles: null,
          submit: null,
        });

      },
      [],
    );


  /* ==========================================================
     MEMOIZED RETURN
  ========================================================== */

  return useMemo(
    () => ({
      groups,
      total,
      companyRoles,

      loading,
      error,

      drawerOpen,
      drawerMode,
      drawerTarget,
      drawerMenus,
      drawerUnitMenus,

      openCreateDrawer,
      openEditDrawer,

      closeDrawer,

      createAccess,
      updateAccess,

      removeAccess,
      toggleActive,
      resetPassword,

      refresh: load,

      clearError,
    }),
    [
      groups,
      total,
      companyRoles,

      loading,
      error,

      drawerOpen,
      drawerMode,
      drawerTarget,
      drawerMenus,
      drawerUnitMenus,

      openCreateDrawer,
      openEditDrawer,

      closeDrawer,

      createAccess,
      updateAccess,

      removeAccess,
      toggleActive,
      resetPassword,

      load,

      clearError,
    ],
  );
}


/* ============================================================
   DEFAULT EXPORT
============================================================ */

export default useTeamAccess;
