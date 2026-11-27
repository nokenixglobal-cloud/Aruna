//=======================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\hooks\useManpower.ts
//=======================================================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  Manpower,
  ManpowerFormValues,
  UnitOption,
  JabatanOption,
} from "../types/manpower";

import {
  getManpower,
  getStrukturPosisi,
  createManpower,
  uploadManpowerDocuments,
  deleteManpower,
  offboardManpower as offboardManpowerRequest,
} from "../services/manpowerService";

/* =====================================================
   TYPE
===================================================== */

type JabatanByPlacement =
  Record<
    string,
    JabatanOption[]
  >;

/* =====================================================
   HOOK
===================================================== */

export function useManpower() {

  /* ===================================================
     DATA
  =================================================== */

  const [data, setData] =
    useState<Manpower[]>([]);


  const [units, setUnits] =
    useState<UnitOption[]>([]);


  const [jabatan, setJabatan] =
    useState<JabatanOption[]>([]);


  /*
   * Jabatan berdasarkan Company / Unit Usaha.
   *
   * COMPANY
   *   -> jabatan Company
   *
   * UUID UNIT
   *   -> jabatan Unit tersebut
   */

  const [
    jabatanByPlacement,
    setJabatanByPlacement,
  ] =
    useState<JabatanByPlacement>({});


  /* ===================================================
     PAGE STATE
  =================================================== */

  const [loading, setLoading] =
    useState(true);


  const [saving, setSaving] =
    useState(false);


  const [deleting, setDeleting] =
    useState(false);
  const [offboarding, setOffboarding] = useState(false);


  /* ===================================================
     LOAD
  =================================================== */

  const loadData =
    useCallback(
      async () => {

        setLoading(true);

        try {

          const [
            manpowerResult,
            strukturResult,
          ] =
            await Promise.all([
              getManpower(),
              getStrukturPosisi(),
            ]);


          /* =============================================
             MANPOWER
          ============================================= */

          setData(
            manpowerResult,
          );


          /* =============================================
             COMPANY + UNIT
          ============================================= */

          setUnits(
            strukturResult.units,
          );


          /* =============================================
             SEMUA JABATAN
          ============================================= */

          setJabatan(
            strukturResult.jabatan,
          );


          /* =============================================
             JABATAN PER PLACEMENT
          ============================================= */

          setJabatanByPlacement(
            strukturResult
              .jabatanByPlacement,
          );

        } catch (error) {

          console.error(
            "Load manpower error:",
            error,
          );

          /*
           * Jangan menyimpan data lama
           * jika request gagal.
           */

          setJabatanByPlacement(
            {},
          );

        } finally {

          setLoading(false);

        }

      },
      [],
    );


  /* ===================================================
     INITIAL LOAD
  =================================================== */

  useEffect(() => {

    loadData();

  }, [
    loadData,
  ]);


  /* ===================================================
     CREATE / SAVE
  =================================================== */

  const saveManpower =
    async (
      values: ManpowerFormValues,
      documents: File[],
    ) => {

      setSaving(true);

      try {

        /* =============================================
           CREATE MANPOWER
        ============================================= */

        const result =
          await createManpower(
            values,
          );


        /* =============================================
           GET MANPOWER ID
        ============================================= */

        const manpowerId =
          result?.id ??
          result?.manpower_id ??
          result?.data?.id;


        /* =============================================
           UPLOAD DOCUMENT
        ============================================= */

        if (
          manpowerId &&
          documents.length > 0
        ) {

          await uploadManpowerDocuments(
            manpowerId,
            documents,
          );

        }


        /* =============================================
           REFRESH DATA
        ============================================= */

        await loadData();


        return result;

      } finally {

        setSaving(false);

      }

    };


  /* ===================================================
     DELETE
  =================================================== */

  const removeManpower =
    async (
      id: string,
      password: string,
    ) => {

      setDeleting(true);

      try {

        await deleteManpower(
          id,
          password,
        );


        setData(
          (prev) =>
            prev.filter(
              (item) =>
                item.id !== id,
            ),
        );

      } finally {

        setDeleting(false);

      }

    };

  const markManpowerInactive = async (id: string, password: string) => {
    setOffboarding(true);
    try {
      await offboardManpowerRequest(id, password);
      await loadData();
    } finally {
      setOffboarding(false);
    }
  };


  /* ===================================================
     RETURN
  =================================================== */

  return {

    /* ================================================
       DATA
    ================================================ */

    data,

    units,

    jabatan,

    jabatanByPlacement,


    /* ================================================
       STATE
    ================================================ */

    loading,

    saving,

    deleting,
    offboarding,


    /* ================================================
       ACTIONS
    ================================================ */

    loadData,

    saveManpower,

    removeManpower,
    markManpowerInactive,

  };

}
