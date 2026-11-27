//======================================================================
// apps/api/src/company/accounting/cash-accounts/cash-accounts.service.ts
//======================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository, DataSource } from "typeorm";
import { CashAccountEntity } from "./entities/cash-account.entity";
import { CashAccountPaymentChannelEntity } from "./entities/cash-account-payment-channel.entity";
import { CreateCashAccountDto } from "./dto/create-cash-account.dto";
import { UpdateCashAccountDto } from "./dto/update-cash-account.dto";

@Injectable()
export class CashAccountsService {

  constructor(
    @InjectRepository(
      CashAccountEntity,
    )
    private readonly repo:
      Repository<CashAccountEntity>,

    @InjectRepository(
      CashAccountPaymentChannelEntity,
    )
    private readonly paymentChannelRepo:
      Repository<CashAccountPaymentChannelEntity>,

    private readonly dataSource:
      DataSource,
  ) {}


  /* =====================================================
     SCOPE VALIDATION
  ===================================================== */

  private validateScope(
    companyId?: string | null,
    tenantId?: string | null,
  ) {
    const hasCompany =
      Boolean(companyId);

    const hasTenant =
      Boolean(tenantId);

    if (
      (hasCompany && hasTenant) ||
      (!hasCompany && !hasTenant)
    ) {
      throw new BadRequestException(
        "Akun kas harus memiliki tepat satu scope: company_id atau tenant_id",
      );
    }
  }


  /* =====================================================
     GET SYSTEM COMPANY ID
  ===================================================== */

  private async getSystemCompanyId(): Promise<string> {
    const result =
      await this.dataSource.query(`
        SELECT
          id
        FROM
          system.system_company
        WHERE
          is_active = TRUE
        ORDER BY
          created_at ASC
        LIMIT 1
      `);

    const companyId =
      result?.[0]?.id;

    if (!companyId) {
      throw new NotFoundException(
        "System Company aktif tidak ditemukan",
      );
    }

    return String(
      companyId,
    );
  }


  /* =====================================================
     FIND ALL BY COMPANY
  ===================================================== */

  async findAll(
    companyId: string,
  ) {
    this.validateScope(
      companyId,
      null,
    );

    const accounts =
      await this.repo.find({
        where: {
          company_id:
            companyId,

          tenant_id:
            IsNull(),
        },

        order: {
          account_name:
            "ASC",
        },
      });

    if (
      accounts.length === 0
    ) {
      return accounts;
    }

    const accountIds =
      accounts.map(
        (account) =>
          account.id,
      );

    const relations =
      await this.dataSource.query(
        `
        SELECT
          unit_uuid,
          account_id
        FROM
          companies.company_unit_bank_accounts
        WHERE
          account_id = ANY($1::uuid[])
        `,
        [
          accountIds,
        ],
      );

    const relationMap =
      new Map<
        string,
        string[]
      >();

    for (
      const relation
      of relations
    ) {
      const current =
        relationMap.get(
          relation.account_id,
        ) ?? [];

      current.push(
        relation.unit_uuid,
      );

      relationMap.set(
        relation.account_id,
        current,
      );
    }

    return accounts.map(
      (account) => ({
        ...account,

        unit_uuids:
          relationMap.get(
            account.id,
          ) ?? [],
      }),
    );
  }


  /* =====================================================
     FIND ALL BY TENANT
  ===================================================== */

  async findAllByTenant(
    tenantId: string,
  ) {
    this.validateScope(
      null,
      tenantId,
    );

    return this.repo.find({
      where: {
        tenant_id:
          tenantId,

        company_id:
          IsNull(),
      },

      order: {
        account_name:
          "ASC",
      },
    });
  }

  /* =====================================================
     PAYMENT CHANNELS BY CASH ACCOUNT
     Khusus CASH ACCOUNT BANK
  ===================================================== */

  async findPaymentChannels(
    cashAccountId: string,
  ) {
    const account =
      await this.repo.findOne({
        where: {
          id: cashAccountId,
        },
      });

    if (!account) {
      throw new NotFoundException(
        "Akun kas tidak ditemukan",
      );
    }

    if (
      account.account_type !== "BANK"
    ) {
      throw new BadRequestException(
        "Payment channel hanya dapat digunakan untuk akun BANK",
      );
    }

    return this.paymentChannelRepo.find({
      where: {
        cash_account_id:
          cashAccountId,
      },

      order: {
        payment_channel:
          "ASC",
      },
    });
  }


  /* =====================================================
     SAVE PAYMENT CHANNELS
     Khusus CASH ACCOUNT BANK
  ===================================================== */

  async savePaymentChannels(
    cashAccountId: string,
    paymentChannels: string[],
    companyId?: string | null,
    unitUuid?: string | null,
    tenantId?: string | null,
  ) {
    const account =
      await this.repo.findOne({
        where: {
          id: cashAccountId,
        },
      });

    if (!account) {
      throw new NotFoundException(
        "Akun kas tidak ditemukan",
      );
    }

    if (
      account.account_type !== "BANK"
    ) {
      throw new BadRequestException(
        "Payment channel hanya dapat digunakan untuk akun BANK",
      );
    }

    /* ===================================================
       VALIDATE SCOPE
    =================================================== */

    const hasTenant =
      Boolean(tenantId);

    const hasCompany =
      Boolean(companyId);

    if (
      hasTenant &&
      (hasCompany || unitUuid)
    ) {
      throw new BadRequestException(
        "Scope tenant tidak boleh memiliki company atau unit",
      );
    }

    if (
      !hasTenant &&
      !hasCompany
    ) {
      throw new BadRequestException(
        "company_id atau tenant_id wajib diisi",
      );
    }

    if (
      unitUuid &&
      !companyId
    ) {
      throw new BadRequestException(
        "unit_uuid harus memiliki company_id",
      );
    }

    /* ===================================================
       VALID CHANNEL
    =================================================== */

    const allowedChannels = [
      "QRIS",
      "VA",
      "DEBIT",
      "CREDIT",
      "GIRO",
      "CHEQUE",
    ];

    const channels =
      [
        ...new Set(
          (paymentChannels ?? [])
            .map(
              (channel) =>
                String(
                  channel,
                )
                  .trim()
                  .toUpperCase(),
            )
            .filter(Boolean),
        ),
      ];

    const invalidChannels =
      channels.filter(
        (channel) =>
          !allowedChannels.includes(
            channel,
          ),
      );

    if (
      invalidChannels.length > 0
    ) {
      throw new BadRequestException(
        `Payment channel tidak valid: ${invalidChannels.join(", ")}`,
      );
    }

    /* ===================================================
       REPLACE CHANNELS
    =================================================== */

    await this.paymentChannelRepo
      .createQueryBuilder()
      .delete()
      .from(CashAccountPaymentChannelEntity)
      .where(
        "cash_account_id = :cashAccountId",
        { cashAccountId },
      )
      .andWhere(
        tenantId
          ? "tenant_id = :tenantId"
          : "company_id = :companyId",
        tenantId
          ? { tenantId }
          : { companyId },
      )
      .andWhere(
        tenantId
          ? "tenant_id IS NOT NULL"
          : unitUuid
            ? "unit_uuid = :unitUuid"
            : "unit_uuid IS NULL",
        unitUuid
          ? { unitUuid }
          : {},
      )
      .execute();

    if (
      channels.length === 0
    ) {
      return [];
    }

    const entities =
      channels.map(
        (channel) =>
          this.paymentChannelRepo.create({
            cash_account_id:
              cashAccountId,

            payment_channel:
              channel,

            company_id:
              companyId ?? null,

            unit_uuid:
              unitUuid ?? null,

            tenant_id:
              tenantId ?? null,
          }),
      );

    return this.paymentChannelRepo.save(
      entities,
    );
  }
  
  /* =====================================================
     FIND BANK ACCOUNTS BY TENANT
     Untuk pembayaran Transfer TENANT
  ===================================================== */

  async findBankAccountsByTenant(
    tenantId: string,
  ) {
    this.validateScope(
      null,
      tenantId,
    );

    return this.repo.find({
      where: {
        tenant_id:
          tenantId,

        company_id:
          IsNull(),

        account_type:
          "BANK",

        is_active:
          true,
      },

      order: {
        account_name:
          "ASC",
      },
    });
  }

  async findCashAccountsByTenant(
    tenantId: string,
  ) {
    this.validateScope(
      null,
      tenantId,
    );

    return this.repo.find({
      where: {
        tenant_id: tenantId,
        company_id: IsNull(),
        account_type: "KAS",
        is_active: true,
      },
      order: {
        account_name: "ASC",
      },
    });
  }
  /* =====================================================
     FIND BANK ACCOUNTS BY UNIT
     Untuk pembayaran Transfer UNIT
  ===================================================== */

  async findBankAccountsByUnit(
    unitUuid: string,
  ) {
    if (!unitUuid) {
      throw new BadRequestException(
        "unit_uuid wajib diisi",
      );
    }

    const result =
      await this.dataSource.query(
        `
        SELECT
          ca.id,
          ca.account_name,
          ca.account_code,
          ca.account_type,
          ca.bank_name,
          ca.account_number,
          ca.account_holder_name,
          ca.description,
          ca.bank_logo,
          ca.is_active,
          ca.company_id,
          ca.tenant_id
        FROM
          finance.cash_accounts ca

        INNER JOIN
          companies.company_unit_bank_accounts cuba
          ON cuba.account_id = ca.id

        INNER JOIN
          companies.company_units cu
          ON cu.unit_uuid = cuba.unit_uuid

        WHERE
          cuba.unit_uuid = $1::uuid

          AND ca.account_type = 'BANK'

          AND ca.is_active = TRUE

          AND ca.company_id =
              cu.company_id

          AND ca.tenant_id IS NULL

        ORDER BY
          ca.account_name ASC
        `,
        [
          unitUuid,
        ],
      );

    return result;
  }

  async findCashAccountsByUnit(
    unitUuid: string,
  ) {
    if (!unitUuid) {
      throw new BadRequestException(
        "unit_uuid wajib diisi",
      );
    }

    const result =
      await this.dataSource.query(
        `
        SELECT
          ca.id,
          ca.account_name,
          ca.account_code,
          ca.account_type,
          ca.bank_name,
          ca.account_number,
          ca.account_holder_name,
          ca.description,
          ca.bank_logo,
          ca.is_active,
          ca.company_id,
          ca.tenant_id
        FROM
          finance.cash_accounts ca

        INNER JOIN
          companies.company_unit_bank_accounts cuba
          ON cuba.account_id = ca.id

        INNER JOIN
          companies.company_units cu
          ON cu.unit_uuid = cuba.unit_uuid

        WHERE
          cuba.unit_uuid = $1::uuid

          AND ca.account_type = 'KAS'

          AND ca.is_active = TRUE

          AND ca.company_id =
              cu.company_id

          AND ca.tenant_id IS NULL

        ORDER BY
          ca.account_name ASC
        `,
        [
          unitUuid,
        ],
      );

    return result;
  }
  /* =====================================================
     FIND ALL BY SYSTEM
  ===================================================== */

  async findSystemAccounts() {
    const companyId =
      await this.getSystemCompanyId();

    return this.repo.find({
      where: {
        company_id:
          companyId,

        tenant_id:
          IsNull(),
      },

      order: {
        account_name:
          "ASC",
      },
    });
  }


  /* =====================================================
     FIND SYSTEM BANK ACCOUNTS
  ===================================================== */

  async findSystemBankAccounts() {
    const companyId =
      await this.getSystemCompanyId();

    return this.repo.find({
      where: {
        company_id:
          companyId,

        tenant_id:
          IsNull(),

        account_type:
          "BANK",

        is_active:
          true,
      },

      order: {
        account_name:
          "ASC",
      },
    });
  }


  /* =====================================================
     FIND ONE BY COMPANY
  ===================================================== */

  async findOne(
    id: string,
    companyId: string,
  ) {
    const account =
      await this.repo.findOne({
        where: {
          id,

          company_id:
            companyId,

          tenant_id:
            IsNull(),
        },
      });

    if (!account) {
      throw new NotFoundException(
        "Akun kas tidak ditemukan",
      );
    }

    return account;
  }


  /* =====================================================
     FIND ONE BY TENANT
  ===================================================== */

  async findOneByTenant(
    id: string,
    tenantId: string,
  ) {
    const account =
      await this.repo.findOne({
        where: {
          id,

          tenant_id:
            tenantId,

          company_id:
            IsNull(),
        },
      });

    if (!account) {
      throw new NotFoundException(
        "Akun kas tidak ditemukan",
      );
    }

    return account;
  }


  /* =====================================================
     FIND ONE BY SYSTEM
  ===================================================== */

  async findOneBySystem(
    id: string,
  ) {
    const companyId =
      await this.getSystemCompanyId();

    return this.findOne(
      id,
      companyId,
    );
  }


  /* =====================================================
     CREATE BY COMPANY
  ===================================================== */

  async create(
    companyId: string,
    dto: CreateCashAccountDto,
  ) {
    this.validateScope(
      companyId,
      null,
    );

    const {
      unit_uuids,
      ...accountData
    } = dto;

    const entity =
      this.repo.create({
        ...accountData,

        account_number:
          dto.account_number?.trim() || null,

        company_id:
          companyId,

        tenant_id:
          null,
      });

    const saved =
      await this.repo.save(
        entity,
      );
      await this.dataSource.query(
        `
        INSERT INTO finance.cash_balance (
          account_id,
          balance,
          updated_at,
          company_id,
          tenant_id
        )
        VALUES (
          $1::uuid,
          0,
          NOW(),
          $2::uuid,
          NULL
        )
        ON CONFLICT (
          company_id,
          account_id
        )
        WHERE company_id IS NOT NULL
        DO NOTHING
        `,
        [
          saved.id,
          companyId,
        ],
      );
    /* ===================================================
       UNIT RELATIONS
    =================================================== */

    if (
      unit_uuids &&
      unit_uuids.length > 0
    ) {
      await this.dataSource.query(
        `
        INSERT INTO
          companies.company_unit_bank_accounts (
            unit_uuid,
            account_id
          )
        SELECT
          unit_uuid,
          $1::uuid
        FROM
          companies.company_units
        WHERE
          unit_uuid = ANY($2::uuid[])
          AND company_id = $3::uuid
        ON CONFLICT (
          unit_uuid,
          account_id
        )
        DO NOTHING
        `,
        [
          saved.id,
          unit_uuids,
          companyId,
        ],
      );
    }

    return {
      ...saved,

      unit_uuids:
        unit_uuids ?? [],
    };
  }


  /* =====================================================
     CREATE BY TENANT
  ===================================================== */

  async createByTenant(
    tenantId: string,
    dto: CreateCashAccountDto,
  ) {
    this.validateScope(
      null,
      tenantId,
    );

    const {
      unit_uuids,
      ...accountData
    } = dto;

    void unit_uuids;

    const entity =
      this.repo.create({
        ...accountData,

        company_id:
          null,

        tenant_id:
          tenantId,
      });

    const saved =
      await this.repo.save(
        entity,
      );

    await this.dataSource.query(
      `
      INSERT INTO finance.cash_balance (
        account_id,
        balance,
        updated_at,
        company_id,
        tenant_id
      )
      VALUES (
        $1::uuid,
        0,
        NOW(),
        NULL,
        $2::uuid
      )
      ON CONFLICT (
        tenant_id,
        account_id
      )
      WHERE tenant_id IS NOT NULL
      DO NOTHING
      `,
      [
        saved.id,
        tenantId,
      ],
    );

    return saved;
  }


  /* =====================================================
     CREATE BY SYSTEM
  ===================================================== */

  async createBySystem(
    dto: CreateCashAccountDto,
  ) {
    const companyId =
      await this.getSystemCompanyId();

    const {
      unit_uuids,
      ...accountData
    } = dto;

    void unit_uuids;

    const entity =
      this.repo.create({
        ...accountData,

        account_number:
          dto.account_number?.trim() || null,

        company_id:
          companyId,

        tenant_id:
          null,
      });

    const saved =
      await this.repo.save(
        entity,
      );

    await this.dataSource.query(
      `
      INSERT INTO finance.cash_balance (
        account_id,
        balance,
        updated_at,
        company_id,
        tenant_id
      )
      VALUES (
        $1::uuid,
        0,
        NOW(),
        $2::uuid,
        NULL
      )
      ON CONFLICT (
        company_id,
        account_id
      )
      WHERE company_id IS NOT NULL
      DO NOTHING
      `,
      [
        saved.id,
        companyId,
      ],
    );

    return saved;
  }


  /* =====================================================
     UPDATE BY COMPANY
  ===================================================== */

  async update(
    id: string,
    companyId: string,
    dto: UpdateCashAccountDto,
  ) {
    const account =
      await this.findOne(
        id,
        companyId,
      );

    const {
      unit_uuids,
      ...accountData
    } = dto;

    Object.assign(
      account,
      {
        ...accountData,
        ...(dto.account_number !== undefined
          ? { account_number: dto.account_number.trim() || null }
          : {}),
      },
    );

    const saved =
      await this.repo.save(
        account,
      );

    /* ===================================================
       UNIT RELATIONS
    =================================================== */

    if (
      unit_uuids !== undefined
    ) {
      await this.dataSource.transaction(
        async (
          manager,
        ) => {
          await manager.query(
            `
            DELETE FROM
              companies.company_unit_bank_accounts
            WHERE
              account_id = $1::uuid
              AND unit_uuid IN (
                SELECT
                  unit_uuid
                FROM
                  companies.company_units
                WHERE
                  company_id = $2::uuid
              )
            `,
            [
              id,
              companyId,
            ],
          );

          if (
            unit_uuids.length > 0
          ) {
            await manager.query(
              `
              INSERT INTO
                companies.company_unit_bank_accounts (
                  unit_uuid,
                  account_id
                )
              SELECT
                unit_uuid,
                $1::uuid
              FROM
                companies.company_units
              WHERE
                unit_uuid = ANY($2::uuid[])
                AND company_id = $3::uuid
              ON CONFLICT (
                unit_uuid,
                account_id
              )
              DO NOTHING
              `,
              [
                id,
                unit_uuids,
                companyId,
              ],
            );
          }
        },
      );
    }

    return {
      ...saved,

      unit_uuids:
        unit_uuids ??
        undefined,
    };
  }


  /* =====================================================
     UPDATE BY TENANT
  ===================================================== */

  async updateByTenant(
    id: string,
    tenantId: string,
    dto: UpdateCashAccountDto,
  ) {
    const account =
      await this.findOneByTenant(
        id,
        tenantId,
      );

    const {
      unit_uuids,
      ...accountData
    } = dto;

    void unit_uuids;

    Object.assign(
      account,
      accountData,
    );

    return this.repo.save(
      account,
    );
  }


  /* =====================================================
     UPDATE BY SYSTEM
  ===================================================== */

  async updateBySystem(
    id: string,
    dto: UpdateCashAccountDto,
  ) {
    const companyId =
      await this.getSystemCompanyId();

    const account =
      await this.findOne(
        id,
        companyId,
      );

    const {
      unit_uuids,
      ...accountData
    } = dto;

    void unit_uuids;

    Object.assign(
      account,
      {
        ...accountData,
        ...(dto.account_number !== undefined
          ? { account_number: dto.account_number.trim() || null }
          : {}),
      },
    );

    return this.repo.save(
      account,
    );
  }


  /* =====================================================
     DELETE BY COMPANY
  ===================================================== */

  async delete(
    id: string,
    companyId: string,
  ) {
    const account =
      await this.findOne(
        id,
        companyId,
      );

    await this.repo.remove(
      account,
    );

    return {
      success:
        true,

      message:
        "Akun kas berhasil dihapus",

      account_id:
        id,
    };
  }


  /* =====================================================
     DELETE BY TENANT
  ===================================================== */

  async deleteByTenant(
    id: string,
    tenantId: string,
  ) {
    const account =
      await this.findOneByTenant(
        id,
        tenantId,
      );

    await this.repo.remove(
      account,
    );

    return {
      success:
        true,

      message:
        "Akun kas berhasil dihapus",

      account_id:
        id,
    };
  }


  /* =====================================================
     DELETE BY SYSTEM
  ===================================================== */

  async deleteBySystem(
    id: string,
  ) {
    const companyId =
      await this.getSystemCompanyId();

    const account =
      await this.findOne(
        id,
        companyId,
      );

    await this.repo.remove(
      account,
    );

    return {
      success:
        true,

      message:
        "Akun kas system berhasil dihapus",

      account_id:
        id,
    };
  }


  /* =====================================================
     TOGGLE ACTIVE / INACTIVE BY COMPANY
  ===================================================== */

  async toggle(
    id: string,
    companyId: string,
    isActive: boolean,
  ) {
    const account =
      await this.findOne(
        id,
        companyId,
      );

    account.is_active =
      isActive;

    return this.repo.save(
      account,
    );
  }


  /* =====================================================
     TOGGLE ACTIVE / INACTIVE BY TENANT
  ===================================================== */

  async toggleByTenant(
    id: string,
    tenantId: string,
    isActive: boolean,
  ) {
    const account =
      await this.findOneByTenant(
        id,
        tenantId,
      );

    account.is_active =
      isActive;

    return this.repo.save(
      account,
    );
  }


  /* =====================================================
     TOGGLE ACTIVE / INACTIVE BY SYSTEM
  ===================================================== */

  async toggleBySystem(
    id: string,
    isActive: boolean,
  ) {
    const companyId =
      await this.getSystemCompanyId();

    const account =
      await this.findOne(
        id,
        companyId,
      );

    account.is_active =
      isActive;

    return this.repo.save(
      account,
    );
  }


  /* =====================================================
     GET REAL BALANCE BY COMPANY
  ===================================================== */

  async getBalance(
    accountId: string,
    companyId: string,
  ) {
    await this.findOne(
      accountId,
      companyId,
    );

    const result =
      await this.dataSource.query(
        `
        SELECT
          COALESCE(
            capital.total,
            0
          )
          +
          COALESCE(
            income.total,
            0
          )
          -
          COALESCE(
            expense.total,
            0
          )
          AS balance

        FROM
        (
          SELECT
            COALESCE(
              SUM(amount_in),
              0
            )
            -
            COALESCE(
              SUM(amount_out),
              0
            )
            AS total

          FROM
            finance.owner_equity_transactions

          WHERE
            account_id = $1
            AND company_id = $2
        ) capital

        LEFT JOIN
        (
          SELECT
            COALESCE(
              SUM(amount),
              0
            ) AS total

          FROM
            finance.income_records

          WHERE
            cash_account_id = $1
            AND company_id = $2
        ) income
        ON TRUE

        LEFT JOIN
        (
          SELECT
            COALESCE(
              SUM(amount),
              0
            ) AS total

          FROM
            finance.expense_records

          WHERE
            cash_account_id = $1
            AND company_id = $2
            AND approval_status = 'approved'
        ) expense
        ON TRUE
        `,
        [
          accountId,
          companyId,
        ],
      );

    return {
      account_id:
        accountId,

      balance:
        Number(
          result?.[0]?.balance ??
          0,
        ),
    };
  }


  /* =====================================================
     GET REAL BALANCE BY TENANT
  ===================================================== */

  async getBalanceByTenant(
    accountId: string,
    tenantId: string,
  ) {
    await this.findOneByTenant(
      accountId,
      tenantId,
    );

    const result =
      await this.dataSource.query(
        `
        SELECT
          COALESCE(
            capital.total,
            0
          )
          +
          COALESCE(
            income.total,
            0
          )
          -
          COALESCE(
            expense.total,
            0
          )
          AS balance

        FROM
        (
          SELECT
            COALESCE(
              SUM(amount_in),
              0
            )
            -
            COALESCE(
              SUM(amount_out),
              0
            )
            AS total

          FROM
            finance.owner_equity_transactions

          WHERE
            account_id = $1
            AND tenant_id = $2
            AND company_id IS NULL
        ) capital

        LEFT JOIN
        (
          SELECT
            COALESCE(
              SUM(amount),
              0
            ) AS total

          FROM
            finance.income_records

          WHERE
            cash_account_id = $1
            AND tenant_id = $2
            AND company_id IS NULL
        ) income
        ON TRUE

        LEFT JOIN
        (
          SELECT
            COALESCE(
              SUM(amount),
              0
            ) AS total

          FROM
            finance.expense_records

          WHERE
            cash_account_id = $1
            AND tenant_id = $2
            AND company_id IS NULL
        ) expense
        ON TRUE
        `,
        [
          accountId,
          tenantId,
        ],
      );

    return {
      account_id:
        accountId,

      balance:
        Number(
          result?.[0]?.balance ??
          0,
        ),
    };
  }


  /* =====================================================
     GET REAL BALANCE BY SYSTEM
  ===================================================== */

  async getBalanceBySystem(
    accountId: string,
  ) {
    const companyId =
      await this.getSystemCompanyId();

    return this.getBalance(
      accountId,
      companyId,
    );
  }
}
