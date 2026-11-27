//=======================================================
// apps/api/src/approvals/handlers/setup-draft.handler.ts
//=======================================================
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';

import { PoolClient } from 'pg';
import { randomUUID } from 'crypto';

@Injectable()
export class SetupDraftHandler {
  // =====================================================
  // APPROVE SETUP DRAFT
  //
  // Handler hanya menangani business logic setup_draft.
  //
  // ApprovalService yang menangani:
  // - lock approval
  // - policy / role
  // - status approval
  // - commit / rollback
  //
  // Handler tidak mengubah companies.approvals.
  // =====================================================
  async approve(
    client: PoolClient,
    entityId: string,
    approverId: string,
    note?: string,
  ) {
    // ===================================================
    // 1. AMBIL DRAFT + LOCK
    // ===================================================
    const draftRes = await client.query(
      `
      SELECT
        id,
        user_id,
        company_data,
        unit_usaha_data,
        pricing_data,
        company_logo,
        status
      FROM companies.setup_drafts
      WHERE id = $1::uuid
      FOR UPDATE
      `,
      [entityId],
    );

    const draft = draftRes.rows[0];

    if (!draft) {
      throw new BadRequestException(
        'Setup draft tidak ditemukan',
      );
    }

    // ===================================================
    // 2. VALIDASI STATUS DRAFT
    // ===================================================
    if (
      draft.status !== 'waiting_approval' &&
      draft.status !== 'pending'
    ) {
      throw new BadRequestException(
        `Setup draft tidak dapat diapprove. Status: ${draft.status}`,
      );
    }

    // ===================================================
    // 3. LOCK USER
    // ===================================================
    const userRes = await client.query(
      `
      SELECT
        id,
        company_id,
        status_setup,
        is_approved
      FROM core.users
      WHERE id = $1::uuid
      FOR UPDATE
      `,
      [draft.user_id],
    );

    const user = userRes.rows[0];

    if (!user) {
      throw new BadRequestException(
        'User pemilik setup tidak ditemukan',
      );
    }

    // ===================================================
    // 4. USER TIDAK BOLEH SUDAH MEMILIKI COMPANY
    // ===================================================
    if (user.company_id) {
      throw new BadRequestException(
        'User sudah memiliki company',
      );
    }

    // ===================================================
    // 5. DATA COMPANY
    // ===================================================
    const companyData =
      draft.company_data &&
      typeof draft.company_data === 'object'
        ? draft.company_data
        : {};

    const companyName =
      companyData.nama_perusahaan ||
      companyData.company_name ||
      companyData.nama;

    if (!companyName) {
      throw new BadRequestException(
        'Nama perusahaan pada setup draft tidak ditemukan',
      );
    }

    const companyType =
      companyData.company_type_kode ||
      companyData.company_type ||
      companyData.tipe_perusahaan ||
      companyData.bentuk_usaha ||
      'PT';

    const pricingData =
      draft.pricing_data && typeof draft.pricing_data === 'object'
        ? draft.pricing_data
        : {};
    const billingPeriod = String(
      pricingData.billing_period || pricingData.subscription_billing_period || '',
    ).toUpperCase();
    const billingCycle = billingPeriod === 'YEARLY' || billingPeriod === 'TAHUNAN'
      ? 'YEARLY'
      : billingPeriod === 'MONTHLY' || billingPeriod === 'BULANAN'
        ? 'MONTHLY'
        : null;

    const companyAddress =
      companyData.company_address ||
      companyData.alamat ||
      companyData.alamat_perusahaan ||
      null;
    const companyProvinceId = companyData.provinsi_id || companyData.provinceId || null;
    const companyRegencyId = companyData.kabupaten_id || companyData.regencyId || null;
    const companyLatitude = companyData.latitude == null || companyData.latitude === "" ? null : Number(companyData.latitude);
    const companyLongitude = companyData.longitude == null || companyData.longitude === "" ? null : Number(companyData.longitude);
    if ((companyLatitude == null) !== (companyLongitude == null)) {
      throw new BadRequestException('Latitude dan longitude perusahaan harus diisi bersama');
    }
    if (
      (companyLatitude != null && (!Number.isFinite(companyLatitude) || companyLatitude < -90 || companyLatitude > 90)) ||
      (companyLongitude != null && (!Number.isFinite(companyLongitude) || companyLongitude < -180 || companyLongitude > 180))
    ) {
      throw new BadRequestException('Titik lokasi perusahaan pada draft tidak valid');
    }
    if (companyProvinceId && companyRegencyId) {
      const regionResult = await client.query(
        `SELECT 1
         FROM wilayah.provinsi p
         JOIN wilayah.kabupaten k ON k.provinsi_id::text = p.id::text
         WHERE p.id::text = $1 AND k.id::text = $2
         LIMIT 1`,
        [String(companyProvinceId), String(companyRegencyId)],
      );
      if (!regionResult.rowCount) {
        throw new BadRequestException('Kabupaten/kota pada draft tidak sesuai dengan provinsi');
      }
    } else if (companyProvinceId || companyRegencyId) {
      throw new BadRequestException('Provinsi dan kabupaten/kota pada draft harus lengkap');
    }
    const companyNpwp = companyData.npwp || null;
    const companyNib = companyData.nib || null;

    // ===================================================
    // 6. DATA UNIT USAHA
    // ===================================================
    const unitUsahaData =
      draft.unit_usaha_data &&
      typeof draft.unit_usaha_data === 'object'
        ? draft.unit_usaha_data
        : {};

    if (
      Array.isArray(unitUsahaData) ||
      typeof unitUsahaData !== 'object'
    ) {
      throw new BadRequestException(
        'Format unit_usaha_data tidak valid',
      );
    }

    // ===================================================
    // 7. FLATTEN UNIT
    // ===================================================
    const unitItems: Array<{
      bidang_usaha_id: string;
      nama_unit: string;
      alamat_unit: string | null;
    }> = [];
    const unitNamesByBusiness = new Map<string, Set<string>>();

    for (const [
      bidangUsahaId,
      units,
    ] of Object.entries(unitUsahaData)) {
      // -------------------------------------------------
      // VALIDASI BIDANG USAHA ID
      // -------------------------------------------------
      if (!bidangUsahaId) {
        throw new BadRequestException(
          'Bidang usaha tidak memiliki ID',
        );
      }

      if (!Array.isArray(units)) {
        throw new BadRequestException(
          `Data unit untuk bidang usaha ${bidangUsahaId} tidak valid`,
        );
      }

      for (const unit of units as any[]) {
        const namaUnit =
          unit?.nama_unit ||
          unit?.unit_name ||
          unit?.nama;

        if (!namaUnit) {
          throw new BadRequestException(
            `Nama unit usaha tidak ditemukan untuk bidang usaha ${bidangUsahaId}`,
          );
        }

        const normalizedName = String(namaUnit)
          .trim()
          .replace(/\s+/g, ' ')
          .toLocaleLowerCase('id-ID');
        const namesForBusiness = unitNamesByBusiness.get(String(bidangUsahaId)) ?? new Set<string>();
        if (namesForBusiness.has(normalizedName)) {
          throw new BadRequestException(
            `Nama unit "${String(namaUnit).trim()}" tercatat lebih dari sekali pada bidang usaha ${bidangUsahaId}. Periksa kembali data draft sebelum approval.`,
          );
        }
        namesForBusiness.add(normalizedName);
        unitNamesByBusiness.set(String(bidangUsahaId), namesForBusiness);

        const alamatUnit =
          unit?.alamat_unit ||
          unit?.unit_address ||
          unit?.alamat ||
          null;

        unitItems.push({
          bidang_usaha_id:
            String(bidangUsahaId),

          nama_unit:
            String(namaUnit).trim(),

          alamat_unit:
            alamatUnit
              ? String(alamatUnit).trim()
              : null,
        });
      }
    }

    // ===================================================
    // 8. HARUS ADA MINIMAL 1 UNIT
    // ===================================================
    if (unitItems.length === 0) {
      throw new BadRequestException(
        'Tidak ada unit usaha pada setup draft',
      );
    }

    // The pricing snapshot is captured alongside the unit draft. Ensure the
    // approved unit count still matches what the applicant reviewed and priced.
    const pricedBusinessRows = Array.isArray(pricingData.detail) ? pricingData.detail : [];
    if (pricedBusinessRows.length > 0) {
      const actualCounts = new Map<string, number>();
      for (const item of unitItems) {
        actualCounts.set(item.bidang_usaha_id, (actualCounts.get(item.bidang_usaha_id) ?? 0) + 1);
      }
      for (const pricedRow of pricedBusinessRows) {
        const businessId = String(pricedRow?.id ?? '').trim();
        const expectedCount = Number(pricedRow?.unitCount);
        if (!businessId || !Number.isInteger(expectedCount) || expectedCount < 0) continue;
        const actualCount = actualCounts.get(businessId) ?? 0;
        if (actualCount !== expectedCount) {
          throw new ConflictException(
            `Jumlah unit pada bidang usaha ${pricedRow?.nama || businessId} tidak sesuai dengan ringkasan biaya (${expectedCount} di draft, ${actualCount} pada data unit). Periksa dan kirim ulang draft sebelum approval.`,
          );
        }
        actualCounts.delete(businessId);
      }
      if (actualCounts.size > 0) {
        throw new ConflictException('Draft memuat unit pada bidang usaha yang tidak tercantum dalam ringkasan biaya. Periksa dan kirim ulang draft sebelum approval.');
      }
    }

    // ===================================================
    // 9. VALIDASI SEMUA BIDANG USAHA
    // ===================================================
    const bidangUsahaIds = [
      ...new Set(
        unitItems.map(
          (item) => item.bidang_usaha_id,
        ),
      ),
    ];

    const bidangRes = await client.query(
      `
      SELECT
        id
      FROM master.bidang_usaha
      WHERE id = ANY($1::uuid[])
      `,
      [bidangUsahaIds],
    );

    const existingBidangIds = new Set(
      bidangRes.rows.map(
        (row: any) => String(row.id),
      ),
    );

    for (const bidangUsahaId of bidangUsahaIds) {
      if (
        !existingBidangIds.has(
          String(bidangUsahaId),
        )
      ) {
        throw new BadRequestException(
          `Bidang usaha ${bidangUsahaId} tidak ditemukan`,
        );
      }
    }

    // ===================================================
    // 10. CREATE COMPANY
    //
    // Company baru dibuat ketika setup_draft approve.
    //
    // company_id pada companies.approvals TIDAK diubah.
    // ===================================================
    const companyId = randomUUID();

    // Keep the approved Company Type price as a subscription snapshot. This
    // preserves the actual agreed fee if the master price changes later.
    let companySubscriptionAmount: number | null = null;
    if (billingCycle) {
      const companyPricing = await client.query(
        `
        SELECT pricing.final_price
        FROM settings.company_types company_type
        JOIN master.pricing_company_types pricing
          ON pricing.company_type_id = company_type.id
        WHERE company_type.kode = $1
          AND pricing.billing_cycle = $2
          AND pricing.is_active = TRUE
        ORDER BY pricing.updated_at DESC
        LIMIT 1
        `,
        [companyType, billingCycle],
      );
      if (companyPricing.rows[0]?.final_price !== undefined) {
        companySubscriptionAmount = Number(companyPricing.rows[0].final_price);
      }
    }

    const companyRes = await client.query(
      `
      INSERT INTO companies.company (
        id,
        company_name,
        company_address,
        provinsi_id,
        kabupaten_id,
        latitude,
        longitude,
        company_logo,
        company_type_kode,
        owner_user_id,
        user_id,
        subscription_billing_cycle,
        subscription_started_at,
        subscription_amount,
        payment_due_at,
        is_active,
        status,
        created_at,
        updated_at
      )
      VALUES (
        $1::uuid,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7,
        $8,
        $9,
        $10,
        $10::uuid,
        $11::varchar,
        NOW(),
        $12,
        CASE WHEN $11::varchar = 'YEARLY' THEN NOW() + INTERVAL '1 year'
             WHEN $11::varchar = 'MONTHLY' THEN NOW() + INTERVAL '1 month'
             ELSE NULL END,
        true,
        1,
        NOW(),
        NOW()
      )
      RETURNING
        id,
        company_name,
        company_address,
        provinsi_id,
        kabupaten_id,
        latitude,
        longitude,
        company_logo,
        company_type_kode,
        owner_user_id,
        user_id,
        is_active,
        status,
        created_at,
        updated_at,
        subscription_billing_cycle,
        subscription_started_at,
        subscription_amount,
        payment_due_at
      `,
      [
        companyId,
        companyName,
        companyAddress,
        companyProvinceId,
        companyRegencyId,
        companyLatitude,
        companyLongitude,
        draft.company_logo || null,
        companyType,
        draft.user_id,
        billingCycle,
        companySubscriptionAmount,
      ],
    );

    const company =
      companyRes.rows[0];

    if (!company?.id) {
      throw new BadRequestException(
        'Company gagal dibuat',
      );
    }

    // NIB and NPWP are canonical legal documents; keep them out of company columns.
    for (const legalDocument of [
      { sourceKey: 'npwp', name: 'NPWP', number: companyNpwp },
      { sourceKey: 'nib', name: 'NIB', number: companyNib },
    ]) {
      if (!legalDocument.number) continue;
      await client.query(
        `INSERT INTO companies.company_legalities (company_id, source_key, nama, nomor, keterangan)
         VALUES ($1::uuid, $2, $3, $4, 'Data dari setup awal perusahaan')
         ON CONFLICT (company_id, source_key) WHERE source_key IS NOT NULL DO NOTHING`,
        [companyId, legalDocument.sourceKey, legalDocument.name, String(legalDocument.number).trim()],
      );
    }


    // ===================================================
    // 10B. CREATE DEFAULT CASH ACCOUNTS
    //
    // Setiap company baru otomatis mendapatkan:
    // - Kas Kecil
    // - Kas Besar
    //
    // Akun kas ini milik COMPANY.
    // Tidak terkait langsung dengan company_unit.
    //
    // company_id = companyId
    // tenant_id  = NULL
    // ===================================================

    const defaultCashAccounts = [
      {
        account_type: 'CASH',
        account_name: 'Kas Kecil',
        account_code: 'KAS-KECIL',
        description:
          'Akun kas kecil perusahaan untuk transaksi operasional harian.',
      },
      {
        account_type: 'CASH',
        account_name: 'Kas Besar',
        account_code: 'KAS-BESAR',
        description:
          'Akun kas besar perusahaan untuk penyimpanan dan transaksi kas utama.',
      },
    ];

    const createdCashAccounts: Array<{
      id: string;
      account_type: string;
      account_name: string;
      account_code: string;
      company_id: string;
    }> = [];

    for (const cashAccount of defaultCashAccounts) {
      const cashAccountRes =
        await client.query(
          `
          INSERT INTO finance.cash_accounts (
            id,
            account_type,
            account_name,
            account_code,
            description,
            is_active,
            company_id,
            tenant_id,
            created_at
          )
          VALUES (
            gen_random_uuid(),
            $1,
            $2,
            $3,
            $4,
            TRUE,
            $5::uuid,
            NULL,
            NOW()
          )
          RETURNING
            id,
            account_type,
            account_name,
            account_code,
            company_id
          `,
          [
            cashAccount.account_type,
            cashAccount.account_name,
            cashAccount.account_code,
            cashAccount.description,
            companyId,
          ],
        );

      const createdCashAccount =
        cashAccountRes.rows[0];

      if (!createdCashAccount?.id) {
        throw new BadRequestException(
          `Akun ${cashAccount.account_name} gagal dibuat`,
        );
      }

      // =================================================
      // CREATE INITIAL CASH BALANCE
      //
      // Setiap cash account company otomatis memiliki
      // saldo awal 0.
      //
      // company_id = companyId
      // tenant_id  = NULL
      // balance    = 0
      // =================================================

      const cashBalanceRes =
        await client.query(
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
          DO UPDATE
          SET
            updated_at = NOW()
          RETURNING
            id,
            account_id,
            balance,
            company_id,
            tenant_id,
            updated_at
          `,
          [
            createdCashAccount.id,
            companyId,
          ],
        );

      const createdCashBalance =
        cashBalanceRes.rows[0];

      if (!createdCashBalance?.id) {
        throw new BadRequestException(
          `Saldo awal untuk akun ${cashAccount.account_name} gagal dibuat`,
        );
      }

      createdCashAccounts.push(
        createdCashAccount,
      );
    }
    // ===================================================
    // 10A. SIMPAN ADDON MODULE COMPANY
    //
    // Addon dipilih saat pricing onboarding.
    //
    // pricing_data.addons:
    // [
    //   {
    //     module_id: "...",
    //     ...
    //   }
    // ]
    //
    // Setelah company berhasil dibuat,
    // addon tersebut dipasang ke company.
    //
    // Tidak menggunakan company_types
    // maupun bidang_usaha.
    // ===================================================

    const selectedAddons =
      Array.isArray(pricingData.addons)
        ? pricingData.addons
        : [];

    if (selectedAddons.length > 0) {

      for (const addon of selectedAddons) {

        const addonModuleId =
          addon?.module_id;

        if (!addonModuleId) {
          throw new BadRequestException(
            'Addon module tidak memiliki module_id',
          );
        }

        // -----------------------------------------------
        // VALIDASI ADDON MODULE
        // -----------------------------------------------

        const addonRes =
          await client.query(
            `
            SELECT
              id,
              kode,
              nama,
              is_active
            FROM master.addon_modules
            WHERE id = $1::uuid
            LIMIT 1
            `,
            [addonModuleId],
          );

        const addonModule =
          addonRes.rows[0];

        if (!addonModule) {
          throw new BadRequestException(
            `Addon module ${addonModuleId} tidak ditemukan`,
          );
        }

        if (!addonModule.is_active) {
          throw new BadRequestException(
            `Addon module "${addonModule.nama}" sedang tidak aktif`,
          );
        }

        const requestedAddonCycle = String(addon?.billing_period || addon?.billing_cycle || billingCycle || "").toUpperCase();
        const addonBillingCycle = requestedAddonCycle === "YEARLY" || requestedAddonCycle === "TAHUNAN"
          ? "YEARLY"
          : requestedAddonCycle === "MONTHLY" || requestedAddonCycle === "BULANAN"
            ? "MONTHLY"
            : null;
        if (!addonBillingCycle) {
          throw new BadRequestException(`Periode langganan Add-on "${addonModule.nama}" tidak valid.`);
        }
        const addonPricing = await client.query(
          `SELECT final_price FROM master.pricing_addon_modules
           WHERE addon_module_id = $1::uuid AND billing_cycle = $2 AND is_active = TRUE
           ORDER BY updated_at DESC LIMIT 1`,
          [addonModuleId, addonBillingCycle],
        );
        if (!addonPricing.rowCount) {
          throw new BadRequestException(`Harga Add-on "${addonModule.nama}" untuk periode ${addonBillingCycle} tidak tersedia.`);
        }

        // -----------------------------------------------
        // PASANG ADDON KE COMPANY
        // -----------------------------------------------

        await client.query(
          `
          INSERT INTO companies.company_addon_modules
          (
            company_id,
            addon_module_id,
            subscription_billing_cycle,
            subscription_started_at,
            subscription_amount,
            payment_due_at,
            is_active,
            deactivated_at,
            created_at,
            updated_at
          )
          VALUES
          (
            $1::uuid,
            $2::uuid,
            $3::varchar,
            NOW(),
            $4,
            CASE WHEN $3::varchar = 'YEARLY' THEN NOW() + INTERVAL '1 year'
                 WHEN $3::varchar = 'MONTHLY' THEN NOW() + INTERVAL '1 month'
                 ELSE NULL END,
            TRUE,
            NULL,
            NOW(),
            NOW()
          )
          ON CONFLICT (
            company_id,
            addon_module_id
          )
          DO UPDATE
          SET
            is_active = TRUE,
            subscription_billing_cycle = EXCLUDED.subscription_billing_cycle,
            subscription_started_at = EXCLUDED.subscription_started_at,
            subscription_amount = EXCLUDED.subscription_amount,
            payment_due_at = EXCLUDED.payment_due_at,
            deactivated_at = NULL,
            updated_at = NOW()
          `,
          [
            companyId,
            addonModule.id,
            addonBillingCycle,
            addonPricing.rows[0].final_price,
          ],
        );
      }
    }

    // ===================================================
    // 11. USER → COMPANY
    // ===================================================
    const userUpdateRes =
      await client.query(
        `
        UPDATE core.users
        SET
          company_id = $2::uuid,
          status_setup = 'completed',
          is_approved = true,
          updated_at = NOW()
        WHERE id = $1::uuid
        RETURNING
          id,
          company_id,
          status_setup,
          is_approved
        `,
        [
          draft.user_id,
          companyId,
        ],
      );

    if (!userUpdateRes.rows[0]) {
      throw new BadRequestException(
        'User gagal diperbarui ke company baru',
      );
    }

    // ===================================================
    // 11A. APPROVE IDENTITY VERIFICATION WITH COMPANY SETUP
    // ===================================================
    await client.query(
      `
      UPDATE core.user_verifications
      SET
        status = 'APPROVED',
        rejection_reason = NULL,
        reviewed_by = $2::uuid,
        reviewed_at = NOW(),
        updated_at = NOW()
      WHERE id = (
        SELECT id
        FROM core.user_verifications
        WHERE user_id = $1::uuid
          AND status = 'PENDING'
        ORDER BY submitted_at DESC, created_at DESC
        LIMIT 1
      )
      `,
      [draft.user_id, approverId],
    );

  // ===================================================
  // 12. CARI ROLE OWNER COMPANY
  //
  // OWNER adalah ROLE system dengan scope COMPANY.
  //
  // General Director bukan role.
  // General Director adalah JABATAN perusahaan.
  // ===================================================

  const ownerRoleRes =
    await client.query(
      `
      SELECT
        r.id,
        r.name,
        r.scope_id,
        rs.name AS scope,
        r.level,
        r.is_active
      FROM core.roles r
      INNER JOIN core.role_scopes rs
        ON rs.id = r.scope_id
      WHERE
        LOWER(TRIM(r.name)) = 'owner'
        AND LOWER(TRIM(rs.name)) = 'company'
        AND r.is_active = true
        AND rs.is_active = true
      LIMIT 1
      `,
    );

  const ownerRole =
    ownerRoleRes.rows[0];

  if (!ownerRole) {
    throw new BadRequestException(
      'Role OWNER dengan scope COMPANY tidak ditemukan di core.roles',
    );
  }

  // ===================================================
  // 13. OWNER ROLE COMPANY
  //
  // Struktur:
  //
  // core.roles
  //      │
  //      └── OWNER
  //            │
  //            └── core.company_roles
  //                  └── OWNER
  //
  // User juga mendapatkan:
  //
  // core.user_roles
  //      └── OWNER
  //
  // Sedangkan jabatan:
  //
  // companies.company_jabatan
  //      └── General Director
  //
  // General Director TIDAK dibuat sebagai role.
  // ===================================================


  // ===================================================
  // 13A. CREATE COMPANY ROLE OWNER
  // ===================================================

  const companyOwnerRoleRes =
    await client.query(
      `
      INSERT INTO core.company_roles (
        company_id,
        name,
        description,
        scope_id,
        is_active,
        role_id,
        created_at,
        updated_at
      )
      VALUES (
        $1::uuid,
        'OWNER',
        'Owner perusahaan',
        $2::uuid,
        true,
        $3::uuid,
        NOW(),
        NOW()
      )
      ON CONFLICT (
        company_id,
        name
      )
      DO UPDATE
      SET
        description = EXCLUDED.description,
        scope_id = EXCLUDED.scope_id,
        role_id = EXCLUDED.role_id,
        is_active = true,
        updated_at = NOW()
      RETURNING
        id,
        company_id,
        name,
        description,
        scope_id,
        is_active,
        role_id,
        created_at,
        updated_at
      `,
      [
        companyId,
        ownerRole.scope_id,
        ownerRole.id,
      ],
    );

  const companyOwnerRole =
    companyOwnerRoleRes.rows[0];

  if (!companyOwnerRole) {
    throw new BadRequestException(
      'Role OWNER gagal dibuat pada company',
    );
  }


  // ===================================================
  // 13B. USER → OWNER COMPANY
  //
  // User hasil setup menjadi OWNER COMPANY.
  //
  // Role USER yang sudah ada tidak dihapus.
  // OWNER ditambahkan sebagai role tambahan.
  // ===================================================

  const existingOwnerRes =
    await client.query(
      `
      SELECT 1
      FROM core.user_roles
      WHERE
        user_id = $1::uuid
        AND role_id = $2::uuid
      LIMIT 1
      `,
      [
        draft.user_id,
        ownerRole.id,
      ],
    );

  if (
    existingOwnerRes.rows.length === 0
  ) {
    await client.query(
      `
      INSERT INTO core.user_roles (
        user_id,
        role_id
      )
      VALUES (
        $1::uuid,
        $2::uuid
      )
      `,
      [
        draft.user_id,
        ownerRole.id,
      ],
    );
  }


  // ===================================================
  // 13C. CREATE JABATAN GENERAL DIRECTOR
  //
  // General Director adalah JABATAN perusahaan.
  //
  // Tidak dibuat sebagai role.
  //
  // ROLE:
  //     OWNER
  //
  // JABATAN:
  //     General Director
  //
  // Jabatan ini menjadi posisi pimpinan utama
  // dari user yang mendapatkan role OWNER.
  // ===================================================

  const generalDirectorRes =
    await client.query(
      `
      INSERT INTO companies.company_jabatan (
        name,
        description,
        is_active,
        status,
        company_id,
        created_at,
        updated_at
      )
      VALUES (
        'General Director',
        $2,
        true,
        'approved',
        $1::uuid,
        NOW(),
        NOW()
      )
      ON CONFLICT (
        company_id,
        name
      )
      DO UPDATE
      SET
        description = EXCLUDED.description,
        is_active = true,
        status = 'approved',
        deleted_at = NULL,
        updated_at = NOW()
      RETURNING
        id,
        name,
        description,
        is_active,
        status,
        company_id,
        created_at,
        updated_at
      `,
      [
        companyId,

        'Pimpinan utama perusahaan yang bertanggung jawab atas arah strategis, pengambilan keputusan utama, pengawasan manajemen, pengendalian operasional, serta keseluruhan pengelolaan dan perkembangan perusahaan.',
      ],
    );

  const generalDirector =
    generalDirectorRes.rows[0];

  if (!generalDirector) {
    throw new BadRequestException(
      'Jabatan General Director gagal dibuat pada company',
    );
  }

  const generalDirectorRoleRes = await client.query(
    `SELECT id
     FROM core.company_roles
     WHERE company_id = $1::uuid
       AND jabatan_id = $2::uuid
       AND is_active = true
     ORDER BY created_at ASC
     LIMIT 1`,
    [companyId, generalDirector.id],
  );

  // Jika role jabatan General Director belum ada, gunakan role OWNER
  // sebagai role Company yang mewakili jabatan tersebut.
  const ownerApprovalRoleId = generalDirectorRoleRes.rows[0]?.id ?? companyOwnerRole.id;

  if (!generalDirectorRoleRes.rows[0]) {
    await client.query(
      `UPDATE core.company_roles
       SET jabatan_id = $1::uuid,
           updated_at = NOW()
       WHERE id = $2::uuid
         AND company_id = $3::uuid`,
      [generalDirector.id, companyOwnerRole.id, companyId],
    );
  }

  // Pastikan akun pemilik juga mempunyai assignment role Company agar
  // workflow dengan approver General Director dapat menemukan akunnya.
  await client.query(
    `INSERT INTO core.user_roles (user_id, company_role_id)
     VALUES ($1::uuid, $2::uuid)
     ON CONFLICT DO NOTHING`,
    [draft.user_id, ownerApprovalRoleId],
  );


  // ===================================================
  // 13D. CREATE TUGAS GENERAL DIRECTOR
  //
  // Tugas melekat pada jabatan.
  //
  // Maksimal 5 tugas sesuai constraint:
  //
  // sort_order 1 - 5
  // ===================================================

  const generalDirectorTugas = [
    'Menetapkan arah strategis dan tujuan utama perusahaan.',
    'Memimpin dan mengarahkan kegiatan operasional perusahaan secara keseluruhan.',
    'Mengambil keputusan strategis terkait kebijakan, investasi, dan perkembangan perusahaan.',
    'Mengawasi kinerja manajemen dan memastikan seluruh kegiatan berjalan sesuai kebijakan perusahaan.',
    'Membangun dan menjaga hubungan strategis dengan pihak internal maupun eksternal perusahaan.',
  ];

  for (
    let index = 0;
    index < generalDirectorTugas.length;
    index++
  ) {
    await client.query(
      `
      INSERT INTO companies.company_jabatan_tugas (
        jabatan_id,
        description,
        sort_order,
        created_at,
        updated_at
      )
      VALUES (
        $1::uuid,
        $2,
        $3,
        NOW(),
        NOW()
      )
      ON CONFLICT (
        jabatan_id,
        sort_order
      )
      DO UPDATE
      SET
        description = EXCLUDED.description,
        updated_at = NOW()
      `,
      [
        generalDirector.id,
        generalDirectorTugas[index],
        index + 1,
      ],
    );
  }


  // ===================================================
  // 13E. CREATE TANGGUNG JAWAB GENERAL DIRECTOR
  //
  // Tanggung jawab melekat pada jabatan.
  //
  // Maksimal 5 tanggung jawab sesuai constraint:
  //
  // sort_order 1 - 5
  // ===================================================

  const generalDirectorTanggungJawab = [
    'Bertanggung jawab atas arah strategis dan kebijakan utama perusahaan.',
    'Bertanggung jawab atas pencapaian target dan kinerja perusahaan secara keseluruhan.',
    'Bertanggung jawab atas pengawasan dan pengendalian kegiatan operasional perusahaan.',
    'Bertanggung jawab memastikan pengelolaan perusahaan berjalan sesuai peraturan, kebijakan, dan kepentingan perusahaan.',
    'Bertanggung jawab atas keberlangsungan, pertumbuhan, dan perkembangan perusahaan.',
  ];

  for (
    let index = 0;
    index < generalDirectorTanggungJawab.length;
    index++
  ) {
    await client.query(
      `
      INSERT INTO companies.company_jabatan_tanggung_jawab (
        jabatan_id,
        description,
        sort_order,
        created_at,
        updated_at
      )
      VALUES (
        $1::uuid,
        $2,
        $3,
        NOW(),
        NOW()
      )
      ON CONFLICT (
        jabatan_id,
        sort_order
      )
      DO UPDATE
      SET
        description = EXCLUDED.description,
        updated_at = NOW()
      `,
      [
        generalDirector.id,
        generalDirectorTanggungJawab[index],
        index + 1,
      ],
    );
  }

    // ===================================================
    // 14. CREATE COMPANY UNITS
    // ===================================================
    const createdUnits: Array<{
      unit_uuid: string;
      unit_name: string;
      company_id: string;
      bidang_usaha_id: string;
      alamat_unit: string | null;
    }> = [];

    for (const item of unitItems) {
      const unitUuid =
        randomUUID();

      let unitSubscriptionAmount: number | null = null;
      if (billingCycle) {
        const unitPricing = await client.query(
          `SELECT final_price
           FROM master.pricing_bidang_usaha
           WHERE bidang_usaha_id = $1::uuid
             AND billing_cycle = $2
             AND is_active = TRUE
           ORDER BY updated_at DESC
           LIMIT 1`,
          [item.bidang_usaha_id, billingCycle],
        );
        if (unitPricing.rows[0]?.final_price !== undefined) {
          unitSubscriptionAmount = Number(unitPricing.rows[0].final_price);
        }
      }

      // -------------------------------------------------
      // CREATE UNIT
      // -------------------------------------------------
      const unitRes =
        await client.query(
          `
          INSERT INTO companies.company_units (
            unit_uuid,
            company_id,
            unit_name,
            unit_address,
            bidang_usaha_id,
            subscription_billing_cycle,
            subscription_started_at,
            subscription_amount,
            payment_due_at,
            is_active,
            created_at,
            updated_at
          )
          VALUES (
            $1::uuid,
            $2::uuid,
            $3,
            $4,
            $5::uuid,
            $6::varchar,
            NOW(),
            $7,
            CASE WHEN $6::varchar = 'YEARLY' THEN NOW() + INTERVAL '1 year'
                 WHEN $6::varchar = 'MONTHLY' THEN NOW() + INTERVAL '1 month'
                 ELSE NULL END,
            true,
            NOW(),
            NOW()
          )
          RETURNING
            unit_uuid,
            company_id,
            unit_name,
            unit_address,
            bidang_usaha_id,
            is_active,
            created_at,
            updated_at,
            subscription_billing_cycle,
            subscription_started_at,
            subscription_amount,
            payment_due_at
          `,
          [
            unitUuid,
            companyId,
            item.nama_unit,
            item.alamat_unit,
            item.bidang_usaha_id,
            billingCycle,
            unitSubscriptionAmount,
          ],
        );

      const createdUnit =
        unitRes.rows[0];

      if (!createdUnit?.unit_uuid) {
        throw new BadRequestException(
          `Unit "${item.nama_unit}" gagal dibuat`,
        );
      }

      // -------------------------------------------------
      // CREATE COMPANY SECTOR
      // -------------------------------------------------
      const sectorRes =
        await client.query(
          `
          SELECT
            nama
          FROM master.bidang_usaha
          WHERE id = $1::uuid
          LIMIT 1
          `,
          [item.bidang_usaha_id],
        );

      const sectorName =
        sectorRes.rows[0]?.nama ||
        null;

      await client.query(
        `
        INSERT INTO companies.company_sectors (
          unit_uuid,
          bidang_usaha_id,
          sector_name,
          created_at
        )
        VALUES (
          $1::uuid,
          $2::uuid,
          $3,
          NOW()
        )
        ON CONFLICT (
          unit_uuid,
          bidang_usaha_id
        )
        DO UPDATE
        SET
          sector_name =
            EXCLUDED.sector_name
        `,
        [
          createdUnit.unit_uuid,
          item.bidang_usaha_id,
          sectorName,
        ],
      );

      // -------------------------------------------------
      // SIMPAN HASIL
      // -------------------------------------------------
      createdUnits.push({
        unit_uuid:
          createdUnit.unit_uuid,

        unit_name:
          createdUnit.unit_name,

        company_id:
          createdUnit.company_id,

        bidang_usaha_id:
          createdUnit.bidang_usaha_id,

        alamat_unit:
          createdUnit.unit_address,
      });
    }

    const companyUnitCountResult = await client.query(
      `SELECT COUNT(*)::int AS count FROM companies.company_units WHERE company_id = $1::uuid`,
      [companyId],
    );
    const persistedUnitCount = Number(companyUnitCountResult.rows[0]?.count ?? 0);
    if (persistedUnitCount !== unitItems.length) {
      throw new ConflictException(
        `Jumlah unit yang tersimpan (${persistedUnitCount}) berbeda dari jumlah unit pada draft (${unitItems.length}). Approval dibatalkan agar data Company tidak tersimpan sebagian.`,
      );
    }


  // ===================================================
  // 14A. RELATE KAS KECIL KE SEMUA COMPANY UNITS
  //
  // Kas Kecil otomatis tersedia untuk seluruh unit
  // yang baru dibuat.
  //
  // Kas Besar tetap milik Company secara umum.
  // ===================================================

  const kasKecil =
    createdCashAccounts.find(
      (account) =>
        account.account_code === 'KAS-KECIL',
    );

  if (kasKecil) {
    for (const unit of createdUnits) {
      await client.query(
        `
        INSERT INTO companies.company_unit_bank_accounts (
          unit_uuid,
          account_id
        )
        VALUES (
          $1::uuid,
          $2::uuid
        )
        ON CONFLICT (
          unit_uuid,
          account_id
        )
        DO NOTHING
        `,
        [
          unit.unit_uuid,
          kasKecil.id,
        ],
      );
    }
  }

    // ===================================================
    // 15. DRAFT → APPROVED
    // ===================================================
    const draftUpdateRes =
      await client.query(
        `
        UPDATE companies.setup_drafts
        SET
          status = 'approved',
          updated_at = NOW()
        WHERE id = $1::uuid
          AND status IN (
            'waiting_approval',
            'pending'
          )
        RETURNING
          id,
          user_id,
          status,
          updated_at
        `,
        [draft.id],
      );

    const updatedDraft =
      draftUpdateRes.rows[0];

    if (!updatedDraft) {
      throw new BadRequestException(
        'Setup draft gagal diperbarui menjadi approved',
      );
    }

    // ===================================================
    // 16. RETURN BUSINESS RESULT
    //
    // ApprovalService akan mengubah:
    //
    // companies.approvals.status
    //
    // menjadi approved.
    //
    // Handler tidak menyentuh tabel approvals.
    // ===================================================
    return {
      setup_user_id:
        draft.user_id,

      owner_role_id:
        ownerRole.id,

      company_owner_role_id:
        companyOwnerRole.id,

      company,

      cash_accounts:
        createdCashAccounts,

      units:
        createdUnits,

      draft:
        updatedDraft,

      approved_by:
        approverId,

      note:
        note ?? null,
    };
  }

  // =====================================================
  // REJECT SETUP DRAFT
  //
  // Handler hanya mengubah domain setup_draft.
  // ApprovalService menangani status approval.
  // =====================================================
  async reject(
    client: PoolClient,
    entityId: string,
    approverId: string,
    note?: string,
  ) {
    // ===================================================
    // 1. LOCK DRAFT
    // ===================================================
    const draftRes =
      await client.query(
        `
        SELECT
          id,
          user_id,
          status
        FROM companies.setup_drafts
        WHERE id = $1::uuid
        FOR UPDATE
        `,
        [entityId],
      );

    const draft =
      draftRes.rows[0];

    if (!draft) {
      throw new BadRequestException(
        'Setup draft tidak ditemukan',
      );
    }

    // ===================================================
    // 2. VALIDASI STATUS
    // ===================================================
    if (
      draft.status !==
        'waiting_approval' &&
      draft.status !== 'pending'
    ) {
      throw new BadRequestException(
        `Setup draft tidak dapat ditolak. Status: ${draft.status}`,
      );
    }

    // ===================================================
    // 3. UPDATE DRAFT
    // ===================================================
    const updateRes =
      await client.query(
        `
        UPDATE companies.setup_drafts
        SET
          status = 'rejected',
          updated_at = NOW()
        WHERE id = $1::uuid
          AND status IN (
            'waiting_approval',
            'pending'
          )
        RETURNING
          id,
          user_id,
          status,
          updated_at
        `,
        [entityId],
      );

    const updatedDraft =
      updateRes.rows[0];

    if (!updatedDraft) {
      throw new BadRequestException(
        'Setup draft gagal diperbarui menjadi rejected',
      );
    }

    // A company application rejection also returns a pending identity
    // review to the user with the same correction note.
    await client.query(
      `
      UPDATE core.user_verifications
      SET
        status = 'REJECTED',
        rejection_reason = $2,
        reviewed_by = $3::uuid,
        reviewed_at = NOW(),
        updated_at = NOW()
      WHERE id = (
        SELECT id
        FROM core.user_verifications
        WHERE user_id = $1::uuid
          AND status = 'PENDING'
        ORDER BY submitted_at DESC, created_at DESC
        LIMIT 1
      )
      `,
      [draft.user_id, note ?? 'Pengajuan company ditolak.', approverId],
    );

    return {
      setup_user_id:
        draft.user_id,

      draft:
        updatedDraft,

      rejected_by:
        approverId,

      note:
        note ?? null,
    };
  }
}
