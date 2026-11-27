//======================================================
// apps/api/src/master/master.module.ts
//======================================================

import { Module } from "@nestjs/common";

import { BidangUsahaModule } from "./bidang-usaha/bidang-usaha.module";
import { CompanyTypeModule } from "./company-type/company-type.module";
import { PricingModule } from "./pricing-bidang-usaha/pricing.module";
import { PricingAddonModule } from "./pricing-addon/pricing-addon.module";
import { PricingCompanyTypeModule } from "./pricing-company-type/pricing-company-type.module";
import { AddonModuleModule } from "./addon-modules/addon-module.module";
import { TemplateDocumentsModule } from "./template-documents/template-documents.module";
import { ExpenseCategoriesModule } from "./master-expense-categories/expense-categories.module";
import { ExpenseTypesModule } from "./master-expense-types/expense-types.module";
import { ProductUnitsModule } from "./master-product-units/product-units.module";
import { ProductCategoriesModule } from "./master-product-categories/product-categories.module";
import { ProductTypesModule } from "./master-product-types/product-types.module";
import { BrandsModule } from "./master-brands/brands.module";

import { IncomeCategoriesModule } from "./master-income-categories/income-categories.module";
import { IncomeTypesModule } from "./master-income-types/income-types.module";

import { ConstantsModule } from "./constants";

/* =====================================================
   MODULE
===================================================== */

@Module({

  imports: [
    BidangUsahaModule,
    CompanyTypeModule,
    PricingModule,
    PricingAddonModule,
    PricingCompanyTypeModule,
    AddonModuleModule,
    TemplateDocumentsModule,
    ExpenseCategoriesModule,
    ExpenseTypesModule,
    ConstantsModule,
    IncomeCategoriesModule,
    IncomeTypesModule,
    ProductUnitsModule,
    ProductCategoriesModule,
    ProductTypesModule,
    BrandsModule,
  ],

})

export class MasterModule {}
