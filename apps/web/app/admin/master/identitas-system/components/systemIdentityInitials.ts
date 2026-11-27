export function getSystemInitials(name: string | null | undefined): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  const initials = words.length > 1
    ? words.slice(0, 2).map((word) => word[0]).join("")
    : (words[0] ?? "?").slice(0, 2);

  return initials.toUpperCase();
}
