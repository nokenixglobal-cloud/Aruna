//======================================================
// apps\web\shared\unit-features\penjualan\services\customer.service.ts
//======================================================

import type {
  ApiCustomer,
  Customer,
} from "../types/customer";

/* =====================================================
   CONFIG
===================================================== */

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  "";

/* =====================================================
   CUSTOMER SERVICE
===================================================== */

export default class CustomerService {

  /* ==========================================
     GET CUSTOMERS
  ========================================== */

  static async getCustomers(
    unitUuid: string,
  ): Promise<Customer[]> {

    const response = await fetch(
      `${API_BASE}/customers?unit_uuid=${unitUuid}`,
      {
        credentials: "include",
      },
    );

    if (!response.ok) {
      throw new Error(
        "Gagal memuat data customer.",
      );
    }

    const result =
      await response.json();

    const customers: ApiCustomer[] =
      Array.isArray(result.data)
        ? result.data
        : Array.isArray(result)
        ? result
        : [];

    return customers.map(
      (customer) => ({
        id: customer.id,
        code: customer.code,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        credit_limit:
          Number(
            customer.credit_limit ?? 0,
          ),
      }),
    );
  }

  /* ==========================================
     GET CUSTOMER
  ========================================== */

  static async getCustomer(
    unitUuid: string,
    customerId: string,
  ): Promise<Customer | null> {

    const customers =
      await this.getCustomers(
        unitUuid,
      );

    return (
      customers.find(
        (customer) =>
          customer.id === customerId,
      ) ?? null
    );
  }
}