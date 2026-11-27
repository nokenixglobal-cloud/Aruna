//======================================================
// apps\web\shared\base-features\cash-accounts\services\cash-accounts.service.ts
//======================================================

import type {
  CashAccount,
  CreateCashAccountPayload,
  UpdateCashAccountPayload,
  CashAccountMode,
  BankPaymentChannel,
} from "../types/cash-account.types";


/* =====================================================
   API
===================================================== */

const API =
  "/api/company/accounting/cash-accounts";


/* =====================================================
   RESPONSE
===================================================== */

async function parseResponse<T>(
  response: Response,
): Promise<T> {

  if (!response.ok) {

    let message =
      "Gagal memproses akun kas.";

    try {

      const error =
        await response.json();

      message =
        error?.message ||
        error?.error ||
        message;

    } catch {

      const text =
        await response.text();

      if (text) {
        message = text;
      }
    }

    throw new Error(
      message,
    );
  }

  return response.json();
}


/* =====================================================
   PAYLOAD MAPPER
===================================================== */

function mapCreatePayload(
  payload: CreateCashAccountPayload,
  mode: CashAccountMode,
) {

  const data = {

    account_name:
      payload.accountName?.trim(),

    account_code:
      payload.accountCode?.trim() ||
      undefined,

    account_type:
      payload.accountType,

    provider:
      payload.provider?.trim() ||
      undefined,

    bank_name:
      payload.bankName?.trim() ||
      undefined,

    account_number:
      String(payload.accountNumber ?? "").trim() ||
      undefined,

    account_holder_name:
      payload.accountHolderName?.trim() ||
      undefined,

    description:
      payload.description?.trim() ||
      undefined,

    bank_logo:
      payload.bankLogo ??
      null,
  };


  /* ===================================================
     COMPANY
  =================================================== */

  if (
    mode === "COMPANY"
  ) {
    return {
      ...data,

      unit_uuids:
        payload.unitUuids ??
        [],
    };
  }


  /* ===================================================
     TENANT / SYSTEM
  =================================================== */

  return data;
}


function mapUpdatePayload(
  payload: UpdateCashAccountPayload,
  mode: CashAccountMode,
) {

  const data = {

    account_name:
      payload.accountName?.trim(),

    account_code:
      payload.accountCode?.trim() ||
      undefined,

    account_type:
      payload.accountType,

    provider:
      payload.provider?.trim() ||
      undefined,      
    bank_name:
      payload.bankName?.trim() ||
      undefined,

    account_number:
      String(payload.accountNumber ?? "").trim() ||
      undefined,

    account_holder_name:
      payload.accountHolderName?.trim() ||
      undefined,

    description:
      payload.description?.trim() ||
      undefined,

    bank_logo:
      payload.bankLogo ??
      null,

    is_active:
      payload.isActive,
  };


  /* ===================================================
     COMPANY
  =================================================== */

  if (
    mode === "COMPANY"
  ) {
    return {
      ...data,

      unit_uuids:
        payload.unitUuids ??
        [],
    };
  }


  /* ===================================================
     TENANT / SYSTEM
  =================================================== */

  return data;
}


/* =====================================================
   RESPONSE MAPPER
===================================================== */

function mapCashAccount(
  item: any,
): CashAccount {

  return {

    id:
      String(
        item.id,
      ),

    companyId:
      item.company_id ??
      item.companyId ??
      null,

    tenantId:
      item.tenant_id ??
      item.tenantId ??
      null,

    accountName:
      item.account_name ??
      item.accountName ??
      "",

    accountCode:
      item.account_code ??
      item.accountCode ??
      "",

    accountType:
      item.account_type ??
      item.accountType ??
      "KAS",

    provider:
      item.provider ??
      "",

    paymentChannels:
      Array.isArray(item.payment_channels)
        ? item.payment_channels.map(
            (channel: any) =>
              channel.payment_channel ??
              channel.paymentChannel ??
              channel,
          )
        : Array.isArray(item.paymentChannels)
          ? item.paymentChannels
          : [],

    bankName:
      item.bank_name ??
      item.bankName ??
      "",

    accountNumber:
      item.account_number ??
      item.accountNumber ??
      item.bank_account_number ??
      item.bank_account ??
      item.account_no ??
      "",

    accountHolderName:
      item.account_holder_name ??
      item.accountHolderName ??
      "",

    description:
      item.description ??
      "",

    bankLogo:
      item.bank_logo ??
      item.bankLogo ??
      null,

    isActive:
      item.is_active ??
      item.isActive ??
      true,

    unitUuids:
      item.unit_uuids ??
      item.unitUuids ??
      [],
  };
}


/* =====================================================
   LIST
===================================================== */

export async function getCashAccounts(
  mode: CashAccountMode,
): Promise<CashAccount[]> {

  void mode;

  const response =
    await fetch(
      API,
      {
        credentials:
          "include",

        cache:
          "no-store",
      },
    );

  const json =
    await parseResponse<any>(
      response,
    );

  const list =
    Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
        ? json.data
        : [];

  const accounts: CashAccount[] =
    list.map(
      mapCashAccount,
    );

  return Promise.all(
    accounts.map(
      async (
        account: CashAccount,
      ): Promise<CashAccount> => {

        if (
          account.accountType !==
          "BANK"
        ) {
          return account;
        }

        const paymentChannels =
          await getPaymentChannels(
            account.id,
          );

        return {
          ...account,
          paymentChannels,
        };
      },
    ),
  );
}
/* =====================================================
   PAYMENT CHANNELS
===================================================== */

export async function getPaymentChannels(
  cashAccountId: string,
): Promise<BankPaymentChannel[]> {

  const response =
    await fetch(
      `${API}/${cashAccountId}/payment-channels`,
      {
        credentials:
          "include",

        cache:
          "no-store",
      },
    );

  const json =
    await parseResponse<any>(
      response,
    );

  const list =
    Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
        ? json.data
        : [];

  return list.map(
    (item: any) =>
      item.payment_channel ??
      item.paymentChannel ??
      item,
  );
}


/* =====================================================
   SAVE PAYMENT CHANNELS
===================================================== */

export async function savePaymentChannels(
  cashAccountId: string,
  paymentChannels: BankPaymentChannel[],
) {

  const response =
    await fetch(
      `${API}/${cashAccountId}/payment-channels`,
      {
        method:
          "PUT",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            paymentChannels,
          }),
      },
    );

  return parseResponse<any>(
    response,
  );
}

/* =====================================================
   CREATE
===================================================== */

export async function createCashAccount(
  mode: CashAccountMode,
  payload: CreateCashAccountPayload,
) {

  const response =
    await fetch(
      API,
      {
        method:
          "POST",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            mapCreatePayload(
              payload,
              mode,
            ),
          ),
      },
    );

  const json =
    await parseResponse<any>(
      response,
    );

  return mapCashAccount(
    json?.data ??
    json,
  );
}


/* =====================================================
   UPDATE
===================================================== */

export async function updateCashAccount(
  mode: CashAccountMode,
  id: string,
  payload: UpdateCashAccountPayload,
) {

  const response =
    await fetch(
      `${API}/${id}`,
      {
        method:
          "PUT",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            mapUpdatePayload(
              payload,
              mode,
            ),
          ),
      },
    );

  const json =
    await parseResponse<any>(
      response,
    );

  return mapCashAccount(
    json?.data ??
    json,
  );
}


/* =====================================================
   DELETE
===================================================== */

export async function deleteCashAccount(
  mode: CashAccountMode,
  id: string,
) {

  void mode;

  const response =
    await fetch(
      `${API}/${id}`,
      {
        method:
          "DELETE",

        credentials:
          "include",
      },
    );

  return parseResponse<{
    success: boolean;
    message: string;
    account_id: string;
  }>(
    response,
  );
}


/* =====================================================
   TOGGLE ACTIVE / INACTIVE
===================================================== */

export async function toggleCashAccount(
  mode: CashAccountMode,
  id: string,
  isActive: boolean,
) {

  void mode;

  const response =
    await fetch(
      `${API}/${id}/toggle`,
      {
        method:
          "POST",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            isActive,
          }),
      },
    );

  const json =
    await parseResponse<any>(
      response,
    );

  return mapCashAccount(
    json?.data ??
    json,
  );
}


/* =====================================================
   BALANCE
===================================================== */

export async function getCashAccountBalance(
  mode: CashAccountMode,
  id: string,
) {

  void mode;

  const response =
    await fetch(
      `${API}/${id}/balance`,
      {
        credentials:
          "include",

        cache:
          "no-store",
      },
    );

  return parseResponse<{
    account_id: string;
    balance: number;
  }>(
    response,
  );
}


/* =====================================================
   ACCOUNT TYPES
===================================================== */

export async function getAccountTypes() {

  const response =
    await fetch(
      "/api/master/constants/account-types",
      {
        credentials:
          "include",

        cache:
          "no-store",
      },
    );

  return parseResponse<any>(
    response,
  );
}
