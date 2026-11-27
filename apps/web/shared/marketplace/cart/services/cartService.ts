import type { CartResponse, CustomerOrder } from "../types/cart.types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
function authHeaders(): Record<string, string> {
  // Samakan dengan sesi login user baru dan tetap dukung token legacy.
  const token = localStorage.getItem("user_token") || localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}
async function responseMessage(response: Response) {
  const result = await response.json().catch(() => null);
  const message = result?.message;
  return Array.isArray(message) ? message.join(", ") : message;
}
export async function fetchCart(): Promise<CartResponse> {
  const response = await fetch(`${API}/cart`, { credentials: "include", cache: "no-store", headers: authHeaders() });
  if (!response.ok) {
    const error = new Error((await responseMessage(response)) || "Keranjang gagal dimuat.") as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return response.json();
}
export async function fetchCustomerOrders(): Promise<CustomerOrder[]> {
  const response = await fetch(`${API}/cart/orders`, { credentials: "include", cache: "no-store", headers: authHeaders() });
  if (!response.ok) return [];
  const result = await response.json().catch(() => []);
  return Array.isArray(result) ? result : [];
}
export async function updateCartItem(id: string, qty: number) {
  const response = await fetch(`${API}/cart/item/${id}`, { method: "PUT", credentials: "include", headers: { "Content-Type": "application/json", ...authHeaders() }, body: JSON.stringify({ qty }) });
  if (!response.ok) throw new Error((await responseMessage(response)) || "Jumlah item gagal diperbarui.");
}
export async function removeCartItems(ids: string[]) {
  const responses = await Promise.all(ids.map((id) => fetch(`${API}/cart/item/${id}`, { method: "DELETE", credentials: "include", headers: authHeaders() })));
  if (responses.some((response) => !response.ok)) throw new Error("Item gagal dihapus dari keranjang.");
}
