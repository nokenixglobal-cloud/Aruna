type SectorRecord = {
  sector_name?: unknown;
  bidang_usaha_nama?: unknown;
  nama?: unknown;
  name?: unknown;
};

function readSectorName(value: unknown): string | null {
  if (!value || typeof value !== 'object') return null;
  const sector = value as SectorRecord;
  const name = sector.sector_name ?? sector.bidang_usaha_nama ?? sector.nama ?? sector.name;
  return typeof name === 'string' && name.trim() ? name.trim() : null;
}

export function getCompanyUnitSectorName(value: unknown): string | null {
  const records = Array.isArray(value) ? value : [value];
  const names = records.map(readSectorName).filter((name): name is string => Boolean(name));
  return names.length ? [...new Set(names)].join(', ') : null;
}
