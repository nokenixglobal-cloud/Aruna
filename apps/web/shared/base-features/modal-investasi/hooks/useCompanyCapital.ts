//======================================================
// apps\web\shared\base-features\modal-investasi\hooks\useCompanyCapital.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import useDashboard from "@/app/dashboard/_core/useDashboard";

import type {
  EquityItem,
  ModalInvestasiOption,
} from "../types/equity.types";
import type { CompanyCapitalFormData, CompanyCapitalSourceType } from '../types/company-capital.types';

import {
  DEFAULT_COMPANY_CAPITAL_FORM,
} from "../utils/company-capital.constants";

import { getEquityTransactions } from '../services/equity-transactions.service';
import {
  createCompanyCapital,
  getCompanyCapitalCashAccounts,
  getCompanyCapitalOwners,
} from '../services/company-capital.service';
import { isCompanyCapitalFormComplete } from '../utils/company-capital.utils';

/* =====================================================
   HOOK
===================================================== */

export default function useCompanyCapital() {

  const {
    company,
  } = useDashboard();

	/* ===================================================
		COMPANY
	=================================================== */

	const companyId =
		(
			company as
				| (typeof company & {
						id?: string;
					})
				| null
		)?.id;

  /* ===================================================
     STATE
  =================================================== */

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  const [
    accounts,
    setAccounts,
  ] = useState<EquityItem[]>(
    [],
  );

  const [
    parties,
    setParties,
  ] = useState<
    ModalInvestasiOption[]
  >([]);

  const [
    cashAccounts,
    setCashAccounts,
  ] = useState<
    ModalInvestasiOption[]
  >([]);

  const [
    form,
    setForm,
  ] = useState<CompanyCapitalFormData>(
    DEFAULT_COMPANY_CAPITAL_FORM,
  );

  const [
    openForm,
    setOpenForm,
  ] = useState(false);

  /* ===================================================
     LOAD
  =================================================== */

  const load =
    useCallback(
      async () => {

        try {

          setLoading(true);
          setError(null);

          const [
            equityData,
            accountData,
            partyData,
          ] = await Promise.all([
            getEquityTransactions(),
            getCompanyCapitalCashAccounts(),
            getCompanyCapitalOwners(
              companyId,
            ),
          ]);

          setAccounts(
            equityData,
          );

          setCashAccounts(
            accountData,
          );

          setParties(
            partyData,
          );

        } catch (
          err: any
        ) {

          console.error(
            "LOAD MODAL INVESTASI ERROR",
            err,
          );

          setError(
            err?.message ||
              "Gagal memuat data modal.",
          );

          setAccounts(
            [],
          );

          setCashAccounts(
            [],
          );

          setParties(
            [],
          );

        } finally {

          setLoading(
            false,
          );

        }

      },
      [
        companyId,
      ],
    );

  useEffect(
    () => {
      void load();
    },
    [load],
  );

  /* ===================================================
     UPDATE FIELD
  =================================================== */

  const updateField =
    useCallback(
      <
        K extends keyof
        CompanyCapitalFormData
      >(
        field: K,
        value:
          CompanyCapitalFormData[K],
      ) => {

        setForm(
          (
            previous,
          ) => ({
            ...previous,

            [field]:
              value,
          }),
        );

      },
      [],
    );

  /* ===================================================
     RESET
  =================================================== */

  const resetForm =
    useCallback(
      () => {

        setForm(
          DEFAULT_COMPANY_CAPITAL_FORM,
        );

        setError(
          null,
        );

      },
      [],
    );

  /* ===================================================
     OPEN CREATE
  =================================================== */

  const openCreate =
    useCallback(
      () => {

        resetForm();

        setOpenForm(
          true,
        );

      },
      [
        resetForm,
      ],
    );

  /* ===================================================
     CLOSE FORM
  =================================================== */

  const closeForm =
    useCallback(
      () => {

        resetForm();

        setOpenForm(
          false,
        );

      },
      [
        resetForm,
      ],
    );

  /* ===================================================
     SUBMIT
  =================================================== */

  const submit =
    useCallback(
      async () => {

        if (!isCompanyCapitalFormComplete(form)) {
          return;
        }

        try {

          setSaving(
            true,
          );

          setError(
            null,
          );

          const sourceType: CompanyCapitalSourceType = form.sourceType;

          const payload = {
            transaction_date:
              form.transactionDate,

            cash_account_id:
              form.cashAccountId,

            source_type:
              sourceType,

            amount:
              Number(
                form.nominal,
              ),

            party_id:
              form.partyId ||
              undefined,

            description:
              form.description.trim() ||
              undefined,
          };

          await createCompanyCapital(payload);

          closeForm();

          await load();

        } catch (
          err: any
        ) {

          console.error(
            "SAVE MODAL INVESTASI ERROR",
            err,
          );

          throw err;

        } finally {

          setSaving(
            false,
          );

        }

      },
      [
        form,
        closeForm,
        load,
      ],
    );

  /* ===================================================
     SUMMARY
  =================================================== */

  const totalModalAwal =
    useMemo(
      () =>
        accounts
          .filter(
            (item) =>
              !item.isReversed &&
              item.sourceType ===
              "OPENING_CAPITAL",
          )
          .reduce(
            (
              sum,
              item,
            ) =>
              sum +
              Number(
                item.amountIn ||
                0,
              ),
            0,
          ),
      [accounts],
    );

  const totalInvestasi =
    useMemo(
      () =>
        accounts
          .filter(
            (item) =>
              !item.isReversed &&
              item.sourceType === "CAPITAL_ADDITION",
          )
          .reduce(
            (
              sum,
              item,
            ) =>
              sum +
              Number(
                item.amountIn ||
                0,
              ),
            0,
          ),
      [accounts],
    );

  const totalInvestasiPemilik =
    useMemo(
      () => accounts
        .filter((item) => !item.isReversed && item.sourceType === "OWNER_INVESTMENT")
        .reduce((sum, item) => sum + Number(item.amountIn || 0), 0),
      [accounts],
    );

  const totalKeseluruhan =
    totalModalAwal + totalInvestasi + totalInvestasiPemilik;

  /* ===================================================
     RETURN
  =================================================== */

  return {

    loading,

    saving,

    error,

    accounts,

    parties,

    cashAccounts,

    form,

    openForm,

    totalModalAwal,

    totalInvestasi,

    totalInvestasiPemilik,

    totalKeseluruhan,

    load,

    submit,

    openCreate,

    closeForm,

    resetForm,

    updateField,

    setOpenForm,

  };
}
