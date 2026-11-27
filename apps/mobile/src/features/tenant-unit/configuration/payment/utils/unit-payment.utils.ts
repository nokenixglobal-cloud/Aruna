export function extractRows(value: any): any[] { const data = value?.data ?? value?.items ?? value; if (Array.isArray(data)) return data; if (Array.isArray(data?.data)) return data.data; return []; }
export function isAssigned(row: any, unitId: string) { const ids = row?.unit_uuids ?? row?.unitUuids ?? []; return Array.isArray(ids) && ids.map(String).includes(unitId); }
