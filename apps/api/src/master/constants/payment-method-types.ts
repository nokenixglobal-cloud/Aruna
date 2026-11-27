//======================================================
// apps\api\src\master\constants\payment-method-types.ts
//======================================================


export const PAYMENT_METHOD_TYPES = [
  { value: "CASH", label: "Kas", icon: "Banknote", accountType: "KAS" },
  { value: "BANK_TRANSFER", label: "Transfer Bank", icon: "Building2", accountType: "BANK" },
  { value: "QRIS", label: "QRIS", icon: "QrCode", accountType: "E-WALLET" },
  { value: "E-WALLET", label: "E-Wallet", icon: "Wallet", accountType: "E-WALLET" },
  { value: "DEBIT", label: "Kartu Debit", icon: "CreditCard", accountType: "BANK" },
  { value: "CREDIT", label: "Kartu Kredit", icon: "CreditCard", accountType: "BANK" },
  { value: "GIRO", label: "Giro", icon: "ReceiptText", accountType: "BANK" },
  { value: "CHEQUE", label: "Cek", icon: "FileCheck", accountType: "BANK" },
];


export const ACCOUNT_TYPES = [
  { value: "KAS", label: "Kas" },
  { value: "BANK", label: "Bank" },
  { value: "E-WALLET", label: "E-Wallet" },
];