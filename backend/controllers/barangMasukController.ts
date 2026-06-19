import { Request, Response } from 'express';
import { BarangMasukModel } from '../models/barangMasukModel';

export class BarangMasukController {
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const logs = await BarangMasukModel.getAll();
      res.status(200).json({
        success: true,
        data: logs
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal memuat log barang masuk',
        error: err.message
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const log = await BarangMasukModel.getById(id);
      if (!log) {
        res.status(404).json({
          success: false,
          message: 'Log barang masuk tidak ditemukan'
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
        message: 'Gagal memuat detail barang masuk',
        error: err.message
      });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { barang_id, tanggal_masuk, jumlah_masuk, keterangan } = req.body;

      if (!barang_id) {
        res.status(400).json({ success: false, message: 'Barang harus dipilih.' });
        return;
      }
      if (!tanggal_masuk) {
        res.status(400).json({ success: false, message: 'Tanggal masuk wajib diisi.' });
        return;
      }
      if (!jumlah_masuk || isNaN(Number(jumlah_masuk))) {
        res.status(400).json({ success: false, message: 'Jumlah masuk wajib berupa angka positif.' });
        return;
      }

      const newLog = await BarangMasukModel.create({
        barang_id: parseInt(barang_id, 10),
        tanggal_masuk,
        jumlah_masuk: parseInt(jumlah_masuk, 10),
        keterangan: (keterangan || '').trim()
      });

      res.status(201).json({
        success: true,
        message: 'Transaksi barang masuk berhasil direkam dan stok diperbarui!',
        data: newLog
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        message: err.message || 'Gagal menyimpan transaksi barang masuk.'
      });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const { tanggal_masuk, jumlah_masuk, keterangan } = req.body;

      const updates: any = {};
      if (tanggal_masuk !== undefined) updates.tanggal_masuk = tanggal_masuk;
      if (jumlah_masuk !== undefined) updates.jumlah_masuk = parseInt(jumlah_masuk, 10);
      if (keterangan !== undefined) updates.keterangan = keterangan.trim();

      const isUpdated = await BarangMasukModel.update(id, updates);
      if (!isUpdated) {
        res.status(404).json({
          success: false,
          message: 'Transaksi tidak ditemukan.'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Transaksi barang masuk berhasil diperbarui beserta penyesuaian stok.'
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
      const isDeleted = await BarangMasukModel.delete(id);

      if (!isDeleted) {
        res.status(404).json({
          success: false,
          message: 'Transaksi tidak ditemukan.'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Log transaksi masuk berhasil dihapus dan stok barang dikoreksi.'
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
