//==============================================================
// apps\web\shared\base-features\supplier\util\supplier.utils.ts
//==============================================================


export function formatSupplierDate(
  value?: string | null,
): string {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getSupplierFileName(
  url: string,
): string {
  try {
    const pathname = new URL(url).pathname;
    const name = pathname.split("/").pop();

    return name || "Dokumen";
  } catch {
    return (
      url.split("/").pop() ||
      "Dokumen"
    );
  }
}

export function getSupplierDocuments(
  documentUrls?: string[] | null,
): string[] {
  if (!Array.isArray(documentUrls)) {
    return [];
  }

  return documentUrls.filter(
    (url): url is string =>
      typeof url === "string" &&
      Boolean(url.trim()),
  );
}

export function isSupplierActive(
  isActive?: boolean | null,
): boolean {
  return isActive !== false;
}