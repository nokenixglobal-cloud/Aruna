//=====================================================================
// apps/web/app/admin/unit-usaha/hooks/useUnitUsaha.ts
//=====================================================================

"use client";

import { useEffect, useMemo, useState } from "react";

import {
  UnitUsaha,
  UnitUsahaFilter,
  UnitUsahaSelectOption,
} from "../types/unit-usaha.types";

import {
  filterUnitUsaha,
  getBidangUsahaList,
  getUnitKabupatenOptions,
  getUnitUsaha,
  getUnitUsahaStatistics,
  setUnitUsahaStatus as saveUnitUsahaStatus,
  deleteUnitUsaha as removeUnitUsaha,
} from "../services/unit-usaha.service";

export default function useUnitUsaha() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [units, setUnits] = useState<UnitUsaha[]>([]);
  const [kabupatenOptions, setKabupatenOptions] = useState<UnitUsahaSelectOption[]>([]);

  const [filter, setFilter] = useState<UnitUsahaFilter>({
    search: "",
    bidangUsaha: "all",
    status: "all",
    kabupatenId: "",
  });

  /**
   * ==========================================================
   * LOAD DATA
   * ==========================================================
   */
  const loadData = async () => {
    setLoading(true);
    setLoadError("");

    try {
      const data = await getUnitUsaha();

      setUnits(data);
    } catch (error) {
      console.error("Load Unit Usaha :", error);
      setUnits([]);
      setLoadError(error instanceof Error ? error.message : "Gagal memuat data unit usaha.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    void getUnitKabupatenOptions()
      .then(setKabupatenOptions)
      .catch((error: unknown) => {
        console.error("Gagal memuat opsi wilayah unit usaha:", error);
        setKabupatenOptions([]);
      });
  }, []);

  /**
   * ==========================================================
   * FILTERED DATA
   * ==========================================================
   */
  const filteredUnits = useMemo(() => {
    return filterUnitUsaha(
      units,
      filter.search,
      filter.bidangUsaha,
      filter.status,
      filter.kabupatenId,
    );
  }, [units, filter]);

  /**
   * ==========================================================
   * BIDANG USAHA
   * ==========================================================
   */
  const bidangUsahaList = useMemo(() => {
    return getBidangUsahaList(units);
  }, [units]);

  /**
   * ==========================================================
   * STATISTICS
   * ==========================================================
   */
  const statistics = useMemo(() => {
    return getUnitUsahaStatistics(units);
  }, [units]);

  /**
   * ==========================================================
   * ACTIONS
   * ==========================================================
   */
  const setSearch = (value: string) => {
    setFilter((prev) => ({
      ...prev,
      search: value,
    }));
  };

  const setBidangUsaha = (value: string) => {
    setFilter((prev) => ({
      ...prev,
      bidangUsaha: value,
    }));
  };

  const setStatus = (value: UnitUsahaFilter["status"]) => {
    setFilter((prev) => ({ ...prev, status: value }));
  };

  const setKabupaten = (value: string) => {
    setFilter((prev) => ({ ...prev, kabupatenId: value }));
  };

  const updateUnitStatus = async (unit: UnitUsaha, isActive: boolean) => {
    await saveUnitUsahaStatus(unit.id, isActive);
    await loadData();
  };

  const deleteUnit = async (unit: UnitUsaha) => {
    await removeUnitUsaha(unit.id);
    await loadData();
  };

  return {
    loading,
    loadError,

    units,

    filteredUnits,

    statistics,

    bidangUsahaList,
    kabupatenOptions,

    filter,

    loadData,

    setSearch,

    setBidangUsaha,
    setStatus,
    setKabupaten,
    updateUnitStatus,
    deleteUnit,
  };
}
