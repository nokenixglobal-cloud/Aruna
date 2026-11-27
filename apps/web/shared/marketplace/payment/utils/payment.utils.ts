import type { MarketplacePaymentMethod } from "../types/payment.types";

export function isQrisPaymentMethod(method: MarketplacePaymentMethod) {
  return /QRIS|\bQR\b/i.test(`${method.type} ${method.code} ${method.name}`);
}

export function isBankPaymentMethod(method: MarketplacePaymentMethod) {
  if (isQrisPaymentMethod(method)) return false;
  if (/E.?WALLET|WALLET/i.test(`${method.type} ${method.code} ${method.name}`)) return false;
  return /BANK|TRANSFER|VIRTUAL.?ACCOUNT|\bVA\b/i.test(`${method.type} ${method.code} ${method.name}`);
}

export function getPaymentMethodCategory(method: MarketplacePaymentMethod) {
  if (isQrisPaymentMethod(method)) return "QRIS";
  if (isBankPaymentMethod(method)) return "Virtual Account";
  if (/E.?WALLET|WALLET/i.test(`${method.type} ${method.code} ${method.name}`)) return "E-wallet";
  return method.type.replaceAll("_", " ") || "Pembayaran";
}
