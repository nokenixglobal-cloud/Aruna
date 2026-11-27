export type BuyerProfileReadiness = {
  profileComplete: boolean;
  missingFields: string[];
};

function profileRecord(value: any) {
  return value?.profile ?? value?.data?.profile ?? value?.data ?? value ?? {};
}

function safePath(path: string, fallback = "/entry") {
  return path.startsWith("/") && !path.startsWith("//") ? path : fallback;
}

export function inspectBuyerProfile(profilePayload: any): BuyerProfileReadiness {
  const profile = profileRecord(profilePayload);
  const name = String(profile.full_name || profile.nama_lengkap || profile.nama || "").trim();
  const phone = String(profile.phone || profile.no_hp || "").replace(/\D/g, "");
  const nik = String(profile.nik || profile.NIK || "").replace(/\D/g, "");
  const birthDate = profile.tanggal_lahir || profile.birth_date || profile.date_of_birth;
  const address = String(profile.address || profile.alamat_rumah || profile.alamat || profile.address_line || "").trim();
  const missingFields: string[] = [];
  if (name.length < 2) missingFields.push("Nama lengkap");
  if (phone.length < 6) missingFields.push("Nomor HP");
  if (!/^\d{16}$/.test(nik)) missingFields.push("NIK 16 digit");
  if (!birthDate) missingFields.push("Tanggal lahir");
  if (!address) missingFields.push("Alamat domisili");
  return { profileComplete: missingFields.length === 0, missingFields };
}

/** Buyer profile gate. KTP and selfie are collected later for business onboarding. */
export async function getIdentityRedirect(nextPath: string): Promise<string | null> {
  const safeNext = safePath(nextPath);
  const response = await fetch("/api/user/profile", { credentials: "include", cache: "no-store" });
  if (!response.ok) {
    if (response.status === 401) return `/login?next=${encodeURIComponent(safeNext)}`;
    throw new Error("Status biodata belum dapat diperiksa.");
  }
  const readiness = inspectBuyerProfile(await response.json());
  return readiness.profileComplete
    ? null
    : `/profile/data-diri?next=${encodeURIComponent(safeNext)}`;
}

