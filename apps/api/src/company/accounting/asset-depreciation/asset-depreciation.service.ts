import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

type AssetRow = {
  id: string;
  nama_aset: string;
  kategori: string | null;
  tipe_aset: string | null;
  tanggal_perolehan: string | Date | null;
  nilai_perolehan: string | number | null;
  nilai_residu: string | number | null;
  masa_manfaat: number | string | null;
  metode_depresiasi: string | null;
  disposed_on: string | Date | null;
};

type DepreciationStatus =
  | 'ACTIVE'
  | 'FULLY_DEPRECIATED'
  | 'NOT_OWNED'
  | 'NOT_ACQUIRED'
  | 'MISSING_USEFUL_LIFE'
  | 'INVALID_VALUES'
  | 'UNSUPPORTED_METHOD'
  | 'DISPOSED';

@Injectable()
export class AssetDepreciationService {
  constructor(private readonly dataSource: DataSource) {}

  async getByPeriod(companyId: string, period: string) {
    const [year, month] = period.split('-').map(Number);
    const periodStart = `${period}-01`;
    const periodEnd = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
    const targetMonthIndex = year * 12 + month - 1;

    const assets: AssetRow[] = await this.dataSource.query(
      `SELECT
         a.id,
         a.nama_aset,
         c.name AS kategori,
         a.tipe_aset,
         a.tanggal_perolehan,
         a.nilai_perolehan,
         a.nilai_residu,
         a.masa_manfaat,
         COALESCE(NULLIF(c.default_depreciation_method, ''), NULLIF(a.metode_depresiasi, ''), 'garis_lurus') AS metode_depresiasi,
         disposal.disposed_on
       FROM assets.company_assets a
       LEFT JOIN assets.asset_categories c
         ON c.id = a.kategori_id AND c.company_id = a.company_id
       LEFT JOIN LATERAL (
         SELECT MIN(d.tanggal_eksekusi) AS disposed_on
         FROM assets.asset_disposals d
         WHERE d.asset_id = a.id
           AND d.company_id = a.company_id
           AND d.status = 'executed'
           AND d.tanggal_eksekusi IS NOT NULL
       ) disposal ON TRUE
       WHERE a.company_id = $1::uuid
       ORDER BY a.nama_aset ASC, a.id ASC`,
      [companyId],
    );

    const rows = assets.map((asset) => {
      const cost = Number(asset.nilai_perolehan ?? 0);
      const residual = Number(asset.nilai_residu ?? 0);
      const usefulLifeYears = Number(asset.masa_manfaat ?? 0);
      const usefulLifeMonths = Math.round(usefulLifeYears * 12);
      const method = String(asset.metode_depresiasi ?? 'garis_lurus').trim().toLowerCase();
      const acquisitionDate = asset.tanggal_perolehan ? this.dateOnly(asset.tanggal_perolehan) : null;
      const disposedOn = asset.disposed_on ? this.dateOnly(asset.disposed_on) : null;
      const acquisitionMonthIndex = acquisitionDate
        ? Number(acquisitionDate.slice(0, 4)) * 12 + Number(acquisitionDate.slice(5, 7)) - 1
        : null;
      const depreciableBase = cost - residual;

      let status: DepreciationStatus = 'ACTIVE';
      let reason: string | null = null;
      let periodDepreciation = 0;
      let accumulatedDepreciation = 0;
      let bookValue = 0;
      let annualDepreciation = 0;
      let includedInSchedule = true;

      if (!['milik', 'owned'].includes(String(asset.tipe_aset ?? '').toLowerCase())) {
        status = 'NOT_OWNED';
        reason = 'Aset sewa atau bukan milik tidak disusutkan di sini.';
        includedInSchedule = false;
      } else if (!acquisitionDate || acquisitionMonthIndex === null) {
        status = 'NOT_ACQUIRED';
        reason = 'Tanggal perolehan belum diisi.';
        includedInSchedule = false;
      } else if (acquisitionDate > periodEnd) {
        status = 'NOT_ACQUIRED';
        reason = 'Aset belum diperoleh pada periode ini.';
        includedInSchedule = false;
      } else if (!Number.isFinite(usefulLifeYears) || usefulLifeMonths <= 0) {
        status = 'MISSING_USEFUL_LIFE';
        reason = 'Masa manfaat belum diatur.';
        includedInSchedule = false;
      } else if (!Number.isFinite(cost) || !Number.isFinite(residual) || cost <= 0 || residual < 0 || residual >= cost) {
        status = 'INVALID_VALUES';
        reason = 'Nilai perolehan atau nilai residu perlu diperiksa.';
        includedInSchedule = false;
      } else if (!['garis_lurus', 'straight_line', 'straight-line', 'sl'].includes(method)) {
        status = 'UNSUPPORTED_METHOD';
        reason = `Metode “${asset.metode_depresiasi}” belum didukung untuk perhitungan.`;
        includedInSchedule = false;
      } else if (disposedOn && disposedOn < periodStart) {
        status = 'DISPOSED';
        reason = `Aset sudah didisposal pada ${disposedOn}.`;
        includedInSchedule = false;
      } else {
        const elapsedMonths = targetMonthIndex - acquisitionMonthIndex + 1;
        const depreciatedMonths = Math.min(Math.max(elapsedMonths, 0), usefulLifeMonths);
        const monthlyDepreciation = depreciableBase / usefulLifeMonths;
        annualDepreciation = depreciableBase / usefulLifeYears;
        accumulatedDepreciation = Math.min(depreciableBase, monthlyDepreciation * depreciatedMonths);
        periodDepreciation = elapsedMonths > 0 && elapsedMonths <= usefulLifeMonths
          ? Math.min(monthlyDepreciation, Math.max(depreciableBase - monthlyDepreciation * (depreciatedMonths - 1), 0))
          : 0;
        bookValue = Math.max(cost - accumulatedDepreciation, residual);

        if (disposedOn && disposedOn <= periodEnd) {
          status = 'DISPOSED';
          reason = `Disposal dieksekusi pada ${disposedOn}; periksa nilai buku pada transaksi disposal.`;
          periodDepreciation = 0;
          bookValue = 0;
          includedInSchedule = false;
        } else if (elapsedMonths >= usefulLifeMonths) {
          status = 'FULLY_DEPRECIATED';
          periodDepreciation = elapsedMonths === usefulLifeMonths ? periodDepreciation : 0;
          reason = 'Masa manfaat telah habis; nilai buku dipertahankan sebesar nilai residu.';
        }
      }

      return {
        id: asset.id,
        nama_aset: asset.nama_aset,
        kategori: asset.kategori,
        tanggal_perolehan: acquisitionDate,
        nilai_perolehan: cost,
        nilai_residu: residual,
        masa_manfaat: usefulLifeYears,
        metode_depresiasi: method,
        penyusutan_periode: periodDepreciation,
        penyusutan_tahunan: annualDepreciation,
        akumulasi_penyusutan: accumulatedDepreciation,
        nilai_buku: bookValue,
        status,
        reason,
        included_in_schedule: includedInSchedule,
      };
    });

    const includedRows = rows.filter((row) => row.included_in_schedule);
    return {
      period,
      period_start: periodStart,
      period_end: periodEnd,
      method_basis: 'Garis lurus; satu bulan penuh mulai bulan perolehan sampai akhir masa manfaat.',
      summary: {
        asset_count: includedRows.length,
        excluded_count: rows.length - includedRows.length,
        period_depreciation: includedRows.reduce((sum, row) => sum + row.penyusutan_periode, 0),
        annual_depreciation: includedRows.reduce((sum, row) => sum + row.penyusutan_tahunan, 0),
        accumulated_depreciation: includedRows.reduce((sum, row) => sum + row.akumulasi_penyusutan, 0),
        book_value: includedRows.reduce((sum, row) => sum + row.nilai_buku, 0),
      },
      rows,
    };
  }

  private dateOnly(value: string | Date) {
    if (value instanceof Date) return value.toISOString().slice(0, 10);
    return String(value).slice(0, 10);
  }
}
