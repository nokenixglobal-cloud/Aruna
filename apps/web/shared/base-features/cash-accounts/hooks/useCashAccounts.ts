//======================================================
// apps\web\shared\base-features\cash-accounts\hooks\useCashAccounts.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  CashAccount,
  CashAccountFormData,
  CashAccountMode,
  BankPaymentChannel,
} from "../types/cash-account.types";

import { DEFAULT_FORM } from "../utils/cash-account.constants";

import {
  getCashAccounts,
  getAccountTypes,
  getPaymentChannels,
  savePaymentChannels,
  createCashAccount,
  updateCashAccount,
  deleteCashAccount,
  toggleCashAccount,
} from "../services/cash-accounts.service";


/* =====================================================
   TYPES
===================================================== */

export interface CashAccountUnit {
  unitUuid: string;
  unitName: string;
}


/* =====================================================
   HOOK
===================================================== */

export default function useCashAccounts(
  mode: CashAccountMode,
) {

  /* =====================================================
     STATE
  ===================================================== */

  const [loading, setLoading] =
    useState(true);

  const [accounts, setAccounts] =
    useState<CashAccount[]>([]);

  const [units, setUnits] =
    useState<CashAccountUnit[]>([]);

  const [accountTypes, setAccountTypes] =
    useState<
      {
        value: string;
        label: string;
      }[]
    >([]);

  const [form, setForm] =
    useState<CashAccountFormData>(
      DEFAULT_FORM,
    );

  const [selected, setSelected] =
    useState<CashAccount | null>(null);

  const [openForm, setOpenForm] =
    useState(false);

  const [openModal, setOpenModal] =
    useState(false);

  const [password, setPassword] =
    useState("");

  const [uploadingLogo, setUploadingLogo] =
    useState(false);

  const [action, setAction] =
    useState<
      "delete" | "toggle" | null
    >(null);


  /* =====================================================
     LOAD
  ===================================================== */

  const load = useCallback(
    async () => {
      try {
        setLoading(true);

        const [
          data,
          types,
        ] = await Promise.all([
          getCashAccounts(mode),
          getAccountTypes(),
        ]);

        setAccounts(data);

        setAccountTypes(
          Array.isArray(types)
            ? types
            : types?.data ?? [],
        );


        /* =================================================
           COMPANY → LOAD UNIT USAHA
        ================================================= */

        if (
          mode === "COMPANY"
        ) {

          const API =
            process.env
              .NEXT_PUBLIC_API_URL ||
            "http://localhost:4000/api";

          const response =
            await fetch(
              `${API}/company-units/basic`,
              {
                credentials:
                  "include",

                cache:
                  "no-store",
              },
            );

          if (!response.ok) {
            throw new Error(
              await response.text(),
            );
          }

          const json =
            await response.json();

          const list =
            Array.isArray(
              json?.data,
            )
              ? json.data
              : Array.isArray(json)
                ? json
                : [];

          setUnits(
            list.map(
              (
                item: any,
              ) => ({
                unitUuid:
                  String(
                    item.unit_uuid ??
                    item.unitUuid ??
                    item.id,
                  ),

                unitName:
                  item.unit_name ??
                  item.unitName ??
                  "",
              }),
            ),
          );

        } else {

          /* ===============================================
             TENANT & SYSTEM
             Tidak memiliki Unit Usaha
          =============================================== */

          setUnits([]);
        }

      } finally {
        setLoading(false);
      }
    },
    [mode],
  );


  useEffect(() => {
    void load();
  }, [load]);


  /* =====================================================
     UPDATE FIELD
  ===================================================== */

  const updateField =
    useCallback(
      <
        K extends keyof CashAccountFormData,
      >(
        field: K,
        value:
          CashAccountFormData[K],
      ) => {

        setForm(
          (previous) => ({
            ...previous,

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

      setForm(
        DEFAULT_FORM,
      );

      setSelected(
        null,
      );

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

    }, [resetForm]);


  /* =====================================================
     OPEN EDIT
  ===================================================== */

  const openEdit =
    useCallback(
      async (
        account: CashAccount,
      ) => {

        setSelected(
          account,
        );

        let paymentChannels:
          BankPaymentChannel[] = [];

        if (
          account.accountType === "BANK"
        ) {
          paymentChannels =
            await getPaymentChannels(
              account.id,
            );
        }

        setForm({
          accountName:
            account.accountName,

          accountCode:
            account.accountCode ??
            "",

          accountType:
            account.accountType,

          paymentChannels,

          bankName:
            account.bankName ??
            "",

          accountNumber:
            account.accountNumber ??
            "",

          accountHolderName:
            account.accountHolderName ??
            "",

          description:
            account.description ??
            "",

          bankLogo:
            account.bankLogo ??
            null,

          unitUuids:
            mode === "COMPANY"
              ? account.unitUuids ??
                []
              : [],
        });

        setOpenForm(
          true,
        );

      },
      [mode],
    );


  /* =====================================================
     CLOSE FORM
  ===================================================== */

  const closeForm =
    useCallback(() => {

      resetForm();

      setOpenForm(
        false,
      );

    }, [resetForm]);


  /* =====================================================
     SUBMIT
  ===================================================== */

  const submit =
    useCallback(
      async () => {

        try {

          setLoading(
            true,
          );


          /* ===============================================
             BASE PAYLOAD
          =============================================== */

          const payload: any = {

            accountName:
              form.accountName.trim(),

            accountCode:
              form.accountCode.trim(),

            accountType:
              form.accountType,

            bankName:
              form.bankName.trim() ||
              undefined,

            accountNumber:
              form.accountNumber.trim() ||
              undefined,

            accountHolderName:
              form.accountHolderName.trim() ||
              undefined,

            description:
              form.description.trim() ||
              undefined,

            bankLogo:
              form.bankLogo ??
              null,
          };


          /* ===============================================
             COMPANY ONLY
          =============================================== */

          if (
            mode === "COMPANY"
          ) {
            payload.unitUuids =
              form.unitUuids ??
              [];
          }


          /* ===============================================
             UPDATE
          =============================================== */

          if (
            selected
          ) {

            await updateCashAccount(
              mode,
              selected.id,
              payload,
            );

            if (
              form.accountType === "BANK"
            ) {
              await savePaymentChannels(
                selected.id,
                form.paymentChannels,
              );
            }

          } else {

            /* =============================================
               CREATE
            ============================================= */

            const created =
              await createCashAccount(
                mode,
                payload,
              );

            if (
              form.accountType === "BANK" &&
              created?.id
            ) {
              await savePaymentChannels(
                created.id,
                form.paymentChannels,
              );
            }
          }


          closeForm();

          await load();

        } finally {

          setLoading(
            false,
          );
        }

      },
      [
        form,
        mode,
        selected,
        closeForm,
        load,
      ],
    );


  /* =====================================================
     PAYMENT CHANNEL
  ===================================================== */

  const togglePaymentChannel =
    useCallback(
      (
        channel: BankPaymentChannel,
        checked: boolean,
      ) => {

        setForm(
          (previous) => ({
            ...previous,

            paymentChannels:
              checked
                ? Array.from(
                    new Set([
                      ...previous.paymentChannels,
                      channel,
                    ]),
                  )
                : previous.paymentChannels.filter(
                    (item) =>
                      item !== channel,
                  ),
          }),
        );

      },
      [],
    );


  /* =====================================================
     DELETE
  ===================================================== */

  const remove =
    useCallback(
      async (
        id: string,
      ) => {

        await deleteCashAccount(
          mode,
          id,
        );

        setPassword(
          "",
        );

        setOpenModal(
          false,
        );

        setSelected(
          null,
        );

        setAction(
          null,
        );

        await load();

      },
      [
        mode,
        load,
      ],
    );


  /* =====================================================
     TOGGLE ACTIVE
  ===================================================== */

  const toggle =
    useCallback(
      async (
        id: string,
        isActive: boolean,
      ) => {

        await toggleCashAccount(
          mode,
          id,
          isActive,
        );

        setPassword(
          "",
        );

        setOpenModal(
          false,
        );

        setSelected(
          null,
        );

        setAction(
          null,
        );

        await load();

      },
      [
        mode,
        load,
      ],
    );


  /* =====================================================
     UPLOAD LOGO
  ===================================================== */

  const uploadLogo =
    useCallback(
      async (
        file: File,
      ) => {

        try {

          setUploadingLogo(
            true,
          );

          const fd =
            new FormData();

          fd.append(
            "file",
            file,
          );

          const API =
            process.env
              .NEXT_PUBLIC_API_URL ||
            "http://localhost:4000/api";

          const response =
            await fetch(
              `${API}/upload/cash`,
              {
                method:
                  "POST",

                body:
                  fd,

                credentials:
                  "include",
              },
            );

          if (!response.ok) {
            throw new Error(
              await response.text(),
            );
          }

          const json =
            await response.json();

          updateField(
            "bankLogo",
            json?.url ??
              null,
          );

          return json;

        } finally {

          setUploadingLogo(
            false,
          );
        }
      },
      [
        updateField,
      ],
    );


  /* =====================================================
     RETURN
  ===================================================== */

  return {

    loading,

    accounts,

    units,

    accountTypes,

    form,

    selected,

    openForm,

    openModal,

    uploadingLogo,

    password,

    action,

    load,

    submit,

    remove,

    toggle,

    openCreate,

    openEdit,

    closeForm,

    resetForm,

    updateField,

    togglePaymentChannel,

    uploadLogo,

    setPassword,

    setAction,

    setOpenModal,

    setSelected,

    setOpenForm,
  };
}