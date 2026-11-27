export function formatUnitAddress(unit: Record<string, any>) {
  return [
    unit.unit_address,
    unit.desa?.name ?? unit.desa_name,
    unit.kecamatan?.name ?? unit.kecamatan_name,
    unit.kabupaten?.name ?? unit.kabupaten_name,
    unit.provinsi?.name ?? unit.provinsi_name,
  ].filter(Boolean).join(", ");
}

export function getUnitSector(unit: Record<string, any>) {
  const sector = Array.isArray(unit.bidang_usaha) ? unit.bidang_usaha[0] : unit.bidang_usaha;
  return sector?.sector_name ?? sector?.name ?? sector?.nama ?? unit.bidang_usaha_name ?? "Belum ditentukan";
}

export function formatUnitTime(value?: string | null) {
  return value ? String(value).slice(0, 5) : "Belum diatur";
}
