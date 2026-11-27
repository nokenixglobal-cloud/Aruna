//======================================================
// apps\web\app\admin\master\master-menus\hooks\useMasterLevels.ts
//======================================================

"use client";

import { useState, useEffect, useCallback } from "react";
import type { MasterLevelType, LevelFormData } from "../types/master-menu.types";
import { getLevels, createLevel, deleteLevel } from "../services/master-menu.service";
import { buildCreateLevelPayload } from "../utils/level.mapper";

/* =====================================================
   DEFAULT FORM
===================================================== */

const DEFAULT_FORM:
Readonly<LevelFormData> = {
  name: "",
  level: 0,
  description: "",
  orderNumber: 0,
};

/* =====================================================
   HOOK
===================================================== */

export default function useMasterLevels() {

  /* =====================================================
     STATE
  ===================================================== */

  const [ loading, setLoading, ] = useState(false);
  const [ levels, setLevels, ] = useState< MasterLevelType [] >([]);
  const [ form, setForm, ] = useState< LevelFormData >(DEFAULT_FORM);
  const [ openForm, setOpenForm, ] = useState(false);

  /* =====================================================
     LOAD
  ===================================================== */

  const loadLevels =
    useCallback(
      async () => {
        try {
          setLoading(true);
          const data = await getLevels();
          setLevels(data);
        } finally {
          setLoading(false);
        }
      },
      [],
    );

  useEffect(() => {
    void loadLevels();
  }, [
    loadLevels,
  ]);

  /* =====================================================
     UPDATE FIELD
  ===================================================== */

  const updateField =
    useCallback(
      <
        K extends keyof
        LevelFormData
      >(
        field: K,
        value: LevelFormData[K],
      ) => {
        setForm(
          (prev) => ({
            ...prev,
            [field]:
              value,
          }),
        );
      },
      [],
    );

  /* =====================================================
     RESET
  ===================================================== */

  const resetForm =
    useCallback(() => {
      setForm(DEFAULT_FORM);
    }, []);

  /* =====================================================
     OPEN CREATE
  ===================================================== */

  const openCreate =
    useCallback(() => {
      resetForm();
      setOpenForm(
        true,
      );
    }, [
      resetForm,
    ]);


  /* =====================================================
     CLOSE
  ===================================================== */

  const closeForm = useCallback(() => {
      resetForm();
      setOpenForm(
        false,
      );
    }, [
      resetForm,
    ]);

  /* =====================================================
     SUBMIT
  ===================================================== */
  const submit =
    useCallback(
      async () => {
        try {
          await createLevel(
            buildCreateLevelPayload (form),
          );
          closeForm();
          await loadLevels();
        } catch (error) {
          console.error(
            error,
          );
          throw error;
        }
      },

      [
        form,
        closeForm,
        loadLevels,
      ],
    );

  /* =====================================================
     DELETE
  ===================================================== */

  const remove =
    useCallback(
      async (
        level: number,
      ) => {
        try {
          await deleteLevel(level);
          await loadLevels();
        } catch (error) {
          console.error(error);
          throw error;
        }
      },
      [
        loadLevels,
      ],
    );

  /* =====================================================
     RETURN
  ===================================================== */

  return {
    loading,
    levels,
    form,
    openForm,
    loadLevels,
    updateField,
    openCreate,
    closeForm,
    submit,
    remove,
  };
}
