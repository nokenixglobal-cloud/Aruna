//========================
// apps\web\lib\fetcher.ts
//========================

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api"
).replace(/\/+$/, "");

const IS_LOCAL_API =
  /^https?:\/\/(localhost|127\.0\.0\.1):4000\/api$/i.test(API_URL);

export async function apiFetch(
  url: string,
  options: RequestInit = {},
) {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("user_token")
      : null;

  const path = url.startsWith("/") ? url : `/${url}`;

  const requestUrl =
    typeof window !== "undefined" && IS_LOCAL_API
      ? `/api${path}`
      : `${API_URL}${path}`;

  return fetch(requestUrl, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
}