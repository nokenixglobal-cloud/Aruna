//======================================================
// apps\web\shared\unit-features\penjualan\types\customer.ts
//======================================================

/* =====================================================
   CUSTOMER
===================================================== */

export interface Customer {
  id?: string;

  code?: string;

  name?: string;

  phone?: string;

  email?: string;

  address?: string;

  credit_limit?: number;
}

/* =====================================================
   API CUSTOMER
===================================================== */

export interface ApiCustomer {
  id: string;

  code?: string;

  name: string;

  phone?: string;

  email?: string;

  address?: string;

  credit_limit?: number | string;
}

/* =====================================================
   CUSTOMER OPTION
   (Autocomplete)
===================================================== */

export interface CustomerOption {
  id: string;

  label: string;

  customer: Customer;
}