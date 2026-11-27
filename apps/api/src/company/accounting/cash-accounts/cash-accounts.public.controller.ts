//======================================================================
// apps/api/src/company/accounting/cash-accounts/cash-accounts.public.controller.ts
//======================================================================

import {
  Controller,
  Get,
} from "@nestjs/common";

import {
  CashAccountsService,
} from "./cash-accounts.service";

@Controller(
  "company/accounting/public/cash-accounts",
)
export class CashAccountsPublicController {

  constructor(
    private readonly service:
      CashAccountsService,
  ) {}

  /* =====================================================
     LIST SYSTEM BANK ACCOUNTS

     Mengambil rekening BANK milik
     system.system_company aktif.

     Tidak menggunakan company_id milik user.
  ===================================================== */

  @Get()
  async findAll() {

    return this.service.findSystemBankAccounts();

  }
}