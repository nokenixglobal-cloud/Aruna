import { apiRequest } from '@/lib/api';

function safePath(path: string, fallback = '/entry') {
  return path.startsWith('/') && !path.startsWith('//') ? path : fallback;
}

function profileRecord(payload: any) {
  return payload?.profile ?? payload?.data?.profile ?? payload?.data ?? payload ?? {};
}

/** Buyer profile gate. KTP and selfie are collected only after business onboarding is selected. */
export async function getIdentityRedirect(token: string, nextPath: string): Promise<string | null> {
  const safeNext = safePath(nextPath);
  let payload: any;
  try {
    payload = await apiRequest<any>('/user/profile', token);
  } catch (cause) {
    if (cause instanceof Error && /\b401\b/.test(cause.message)) return `/login?next=${encodeURIComponent(safeNext)}`;
    throw cause;
  }

  const profile = profileRecord(payload);
  const name = String(profile.full_name || profile.nama_lengkap || profile.nama || '').trim();
  const phone = String(profile.phone || profile.no_hp || '').replace(/\D/g, '');
  const nik = String(profile.nik || profile.NIK || '').replace(/\D/g, '');
  const birthDate = profile.tanggal_lahir || profile.birth_date || profile.date_of_birth;
  const address = String(profile.address || profile.alamat_rumah || profile.alamat || profile.address_line || '').trim();
  if (name.length >= 2 && phone.length >= 6 && /^\d{16}$/.test(nik) && birthDate && address) return null;
  return `/profile/data-diri?next=${encodeURIComponent(safeNext)}`;
}

/** KTP/selfie are collected in the selected business onboarding form. */
export async function getBusinessDocumentsRedirect(token: string, nextPath: string): Promise<string | null> {
  const safeNext = safePath(nextPath);
  let payload: any;
  try {
    payload = await apiRequest<any>('/user/verification', token);
  } catch (cause) {
    if (cause instanceof Error && /\b401\b/.test(cause.message)) return `/login?next=${encodeURIComponent(safeNext)}`;
    throw cause;
  }
  const verification = payload?.verification ?? payload?.data ?? payload;
  const status = String(verification?.status || '').toUpperCase();
  if (status !== 'REJECTED' && verification?.ktp_photo_url && verification?.selfie_photo_url) return null;
  return `/setup-awal/dokumen-penanggung-jawab?mode=company&next=${encodeURIComponent(safeNext)}`;
}
