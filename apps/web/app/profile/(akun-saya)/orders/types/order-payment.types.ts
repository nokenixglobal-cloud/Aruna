//====================================================================
//apps\web\app\profile\(akun-saya)\orders\types\order-payment.types.ts
//====================================================================
export type OrderPaymentSession = {
  id: string;
  method: string;
  reference: string;
  amount: number;
  status: string;
  expires_at: string;
  instructions: {
    title?: string;
    account_number?: string;
    account_name?: string;
    bank_name?: string;
    bank_logo?: string;
    qr_payload?: string;
    note?: string;
    simulated?: boolean;
  };
};
