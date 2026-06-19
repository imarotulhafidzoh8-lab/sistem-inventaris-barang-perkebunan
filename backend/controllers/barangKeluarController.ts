import { Request, Response } from 'express';
import { BarangKeluarModel } from '../models/barangKeluarModel';

export class BarangKeluarController {
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const logs = await BarangKeluarModel.getAll();
      res.status(200).json({
        success: true,
        data: logs
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal memuat log barang keluar',
        error: err.message
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const log = await BarangKeluarModel.getById(id);
      if (!log) {
        res.status(404).json({
          success: false,
          message: 'Log barang keluar tidak ditemukan'
        });
        return;
      }
      res.status(200).json({
        success: true,
        data: log
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal memuat detail barang keluar',
        error: err.message
      });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { barang_id, tanggal_keluar, jumlah_keluar, keterangan } = req.body;

      if (!barang_id) {
        res.status(400).json({ success: false, message: 'Barang harus dipilih.' });
        return;
      }
      if (!tanggal_keluar) {
        res.status(400).json({ success: false, message: 'Tanggal keluar wajib diisi.' });
        return;
      }
      if (!jumlah_keluar || isNaN(Number(jumlah_keluar))) {
        res.status(400).json({ success: false, message: 'Jumlah keluar wajib berupa angka positif.' });
        return;
      }

      const newLog = await BarangKeluarModel.create({
        barang_id: parseInt(barang_id, 10),
        tanggal_keluar,
        jumlah_keluar: parseInt(jumlah_keluar, 10),
        keterangan: (keterangan || '').trim()
      });

      res.status(201).json({
        success: true,
        message: 'Transaksi barang keluar berhasil direkam dan stok dikurangi!',
        data: newLog
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        message: err.message || 'Gagal menyimpan transaksi barang keluar.'
      });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const { tanggal_keluar, jumlah_keluar, keterangan } = req.body;

      const updates: any = {};
      if (tanggal_keluar !== undefined) updates.tanggal_keluar = tanggal_keluar;
      if (jumlah_keluar !== undefined) updates.jumlah_keluar = parseInt(jumlah_keluar, 10);
      if (keterangan !== undefined) updates.keterangan = keterangan.trim();

      const isUpdated = await BarangKeluarModel.update(id, updates);
      if (!isUpdated) {
        res.status(404).json({
          success: false,
          message: 'Transaksi tidak ditemukan.'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Transaksi barang keluar berhasil diperbarui beserta penyesuaian stok.'
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        message: err.message || 'Gagal memperbarui log transaksi.'
      });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const isDeleted = await BarangKeluarModel.delete(id);

      if (!isDeleted) {
        res.status(404).json({
          success: false,
          message: 'Transaksi tidak ditemukan.'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Log transaksi keluar berhasil dihapus dan stok dikembalikan.'
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal menghapus log transaksi',
        error: err.message
      });
    }
  }
}
