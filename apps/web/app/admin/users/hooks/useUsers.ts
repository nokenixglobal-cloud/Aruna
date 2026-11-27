//======================================================================
// apps/web/app/admin/users/hooks/useUsers.ts
//======================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getUsers,
  getUserKabupatenOptions,
  toggleUser,
} from "../services/users.service";

import {
  UserRow,
  UsersFilter,
  UsersStatistics,
  RegionOption,
} from "../types/users.types";

export default function useUsers() {
  /* ===========================================================
   * STATE
   * =========================================================== */

  const [loading, setLoading] =
    useState(true);

  const [loadError, setLoadError] = useState("");

  const [users, setUsers] =
    useState<UserRow[]>([]);

  const [kabupatenOptions, setKabupatenOptions] =
    useState<RegionOption[]>([]);

	const [filter, setFilter] =
	useState<UsersFilter>({
		search: "",
		role: "all",
		status: "all",

		provinsi: null,
		kabupaten: null,
		kecamatan: null,
		desa: null,
	});

  /* ===========================================================
   * LOAD DATA
   * =========================================================== */

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const data = await getUsers();

      setUsers(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Gagal memuat data user.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    void getUserKabupatenOptions()
      .then(setKabupatenOptions)
      .catch((error: unknown) => {
        console.error("Load cakupan kabupaten user error:", error);
        setKabupatenOptions([]);
      });
  }, []);

  /* ===========================================================
   * FILTER
   * =========================================================== */

  const setSearch = (value: string) =>
    setFilter((prev) => ({
      ...prev,
      search: value,
    }));

  const setRole = (value: string) =>
    setFilter((prev) => ({
      ...prev,
      role: value,
    }));

  const setStatus = (value: string) =>
    setFilter((prev) => ({
      ...prev,
      status: value,
    }));

  const setProvinsi = (
    value: RegionOption | null
  ) =>
    setFilter((prev) => ({
      ...prev,
      provinsi: value,
      kabupaten: null,
      kecamatan: null,
      desa: null,
    }));

  const setKabupaten = (
    value: RegionOption | null
  ) =>
    setFilter((prev) => ({
      ...prev,
      kabupaten: value,
      kecamatan: null,
      desa: null,
    }));

  const setKecamatan = (
    value: RegionOption | null
  ) =>
    setFilter((prev) => ({
      ...prev,
      kecamatan: value,
      desa: null,
    }));

  const setDesa = (
    value: RegionOption | null
  ) =>
    setFilter((prev) => ({
      ...prev,
      desa: value,
    }));

  /* ===========================================================
   * TOGGLE
   * =========================================================== */

  const handleToggleUser =
    async (
      id: string,
      active: boolean
    ): Promise<boolean> => {
      try {
        await toggleUser(
          id,
          active
        );

        setUsers((prev) =>
          prev.map((user) =>
            user.id === id
              ? {
                  ...user,
                  status_aktif:
                    active ? 0 : 1,
                }
              : user
          )
        );
        return true;
      } catch (err) {
        console.error(err);
        return false;
      }
    };

  const filteredUsers = useMemo(() => {
    const query = filter.search.trim().toLocaleLowerCase();
    return users.filter((user) => {
      const matchesQuery = !query ||
        user.nama.toLocaleLowerCase().includes(query) ||
        user.email.toLocaleLowerCase().includes(query) ||
        (user.no_hp ?? "").toLocaleLowerCase().includes(query);
      const matchesRole = filter.role === "all" ||
        user.role.toLocaleLowerCase().includes(filter.role.toLocaleLowerCase());
      const matchesStatus = filter.status === "all" ||
        (filter.status === "active" && user.status_aktif === 1) ||
        (filter.status === "inactive" && user.status_aktif !== 1);
      const matchesProvinsi = !filter.provinsi || user.provinsi_id === filter.provinsi.id;
      const matchesKabupaten = !filter.kabupaten || user.kabupaten_id === filter.kabupaten.id;
      const matchesKecamatan = !filter.kecamatan || user.kecamatan_id === filter.kecamatan.id;
      const matchesDesa = !filter.desa || user.desa_id === filter.desa.id;

      return matchesQuery && matchesRole && matchesStatus && matchesProvinsi &&
        matchesKabupaten && matchesKecamatan && matchesDesa;
    });
  }, [users, filter]);

  /* ===========================================================
   * STATISTICS
   * =========================================================== */

  const statistics: UsersStatistics =
    useMemo(
      () => ({
        total: users.length,

        active: users.filter(
          (u) =>
            u.status_aktif === 1
        ).length,

        inactive: users.filter(
          (u) =>
            u.status_aktif === 0
        ).length,

        admin: users.filter(
          (u) =>
            u.role
              ?.toUpperCase()
              .includes("ADMIN")
        ).length,
      }),
      [users]
    );

  return {
    loading,
    loadError,

    users,
    filteredUsers,

    filter,

    statistics,
    kabupatenOptions,

    setSearch,
    setRole,
    setStatus,

    setProvinsi,
    setKabupaten,
    setKecamatan,
    setDesa,

    handleToggleUser,

    reload: loadUsers,
  };
}
