const IDENTITY_DRAFT_STORAGE_PREFIX = "aruna:store-onboarding:identity-draft";

export function getIdentityDraftStorageKey(userId: string | null | undefined): string | null {
  const normalizedUserId = String(userId ?? "").trim();
  return normalizedUserId
    ? `${IDENTITY_DRAFT_STORAGE_PREFIX}:${normalizedUserId}`
    : null;
}

export function isIdentityUploadOwnedByUser(
  photoUrl: string | null | undefined,
  userId: string | null | undefined,
  apiOrigin: string,
): boolean {
  if (!photoUrl || !userId) return false;

  try {
    const pathname = new URL(photoUrl, apiOrigin).pathname;
    return pathname.startsWith(`/uploads/verification/${String(userId).trim()}/`);
  } catch {
    return false;
  }
}
