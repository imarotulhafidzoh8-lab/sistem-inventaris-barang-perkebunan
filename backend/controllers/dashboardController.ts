import { Request, Response } from 'express';
import { db } from '../config/database';
import { KategoriModel } from '../models/kategoriModel';
import { BarangModel } from '../models/barangModel';
import { BarangMasukModel } from '../models/barangMasukModel';
import { BarangKeluarModel } from '../models/barangKeluarModel';

export class DashboardController {
  static async getStats(req: Request, res: Response): Promise<void> {
    try {
      let totalBarang = 0;
      let totalKategori = 0;
      let totalBarangMasukQty = 0;
      let totalBarangKeluarQty = 0;
      let transMasukCount = 0;
      let transKeluarCount = 0;

      if (db.isMySQL()) {
        // Query MySQL
        const qBarang = await db.query('SELECT COUNT(*) as count FROM barang');
        totalBarang = qBarang[0].count;

        const qKategori = await db.query('SELECT COUNT(*) as count FROM kategori');
        totalKategori = qKategori[0].count;

        const qMasuk = await db.query('SELECT COUNT(*) as count, SUM(jumlah_masuk) as totalQty FROM barang_masuk');
        transMasukCount = qMasuk[0].count;
        totalBarangMasukQty = Number(qMasuk[0].totalQty) || 0;

        const qKeluar = await db.query('SELECT COUNT(*) as count, SUM(jumlah_keluar) as totalQty FROM barang_keluar');
        transKeluarCount = qKeluar[0].count;
        totalBarangKeluarQty = Number(qKeluar[0].totalQty) || 0;
      } else {
        // Local Fallback JSON aggregates
        const data = db.getData();
        totalBarang = data.barang.length;
        totalKategori = data.kategori.length;
        
        transMasukCount = data.barang_masuk.length;
        totalBarangMasukQty = data.barang_masuk.reduce((sum: number, bm: any) => sum + bm.jumlah_masuk, 0);

        transKeluarCount = data.barang_keluar.length;
        totalBarangKeluarQty = data.barang_keluar.reduce((sum: number, bk: any) => sum + bk.jumlah_keluar, 0);
      }

      res.status(200).json({
        success: true,
        message: 'Statistik inventaris berhasil diambil',
        data: {
          totalBarang,
          totalKategori,
          barangMasuk: {
            count: transMasukCount,
            totalQty: totalBarangMasukQty
          },
          barangKeluar: {
            count: transKeluarCount,
            totalQty: totalBarangKeluarQty
          },
          activeDB: db.isMySQL() ? 'MySQL (Production)' : 'Local File DB (Fallback)',
          connectionError: db.getConnectionError(),
          dbConfig: db.isMySQL() ? { host: db.getConfig().host, database: db.getConfig().database } : null
        }
      });
    } catch (err: any) {
      console.error('Error in DashboardController.getStats:', err);
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil data statistik',
        error: err.message
      });
    }
  }
}
