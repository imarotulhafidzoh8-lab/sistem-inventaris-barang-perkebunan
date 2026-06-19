import { Request, Response } from 'express';
import { BarangModel } from '../models/barangModel';

export class BarangController {
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const items = await BarangModel.getAll();
      res.status(200).json({
        success: true,
        data: items
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal memuat data barang',
        error: err.message
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const item = await BarangModel.getById(id);
      if (!item) {
        res.status(404).json({
          success: false,
          message: 'Data barang tidak ditemukan'
        });
        return;
      }
      res.status(200).json({
        success: true,
        data: item
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal memuat rincian barang',
        error: err.message
      });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { kode_barang, nama_barang, kategori_id, stok, satuan, lokasi_penyimpanan } = req.body;

      // Validation
      if (!kode_barang || !kode_barang.trim()) {
        res.status(400).json({ success: false, message: 'Kode barang wajib diisi.' });
        return;
      }
      if (!nama_barang || !nama_barang.trim()) {
        res.status(400).json({ success: false, message: 'Nama barang wajib diisi.' });
        return;
      }
      if (!kategori_id) {
        res.status(400).json({ success: false, message: 'Kategori barang wajib dipilih.' });
        return;
      }
      if (!satuan || !satuan.trim()) {
        res.status(400).json({ success: false, message: 'Satuan barang wajib diisi.' });
        return;
      }
      if (!lokasi_penyimpanan || !lokasi_penyimpanan.trim()) {
        res.status(400).json({ success: false, message: 'Lokasi penyimpanan wajib diisi.' });
        return;
      }

      // Check unique code beforehand
      const codeCheck = await BarangModel.getByKode(kode_barang.trim());
      if (codeCheck) {
        res.status(400).json({
          success: false,
          message: `Kode barang '${kode_barang}' sudah terdaftar dalam sistem.`
        });
        return;
      }

      const newBarang = await BarangModel.create({
        kode_barang: kode_barang.trim(),
        nama_barang: nama_barang.trim(),
        kategori_id: parseInt(kategori_id, 10),
        stok: parseFloat(stok) || 0,
        satuan: satuan.trim(),
        lokasi_penyimpanan: lokasi_penyimpanan.trim()
      });

      res.status(201).json({
        success: true,
        message: 'Barang baru berhasil ditambahkan ke inventaris.',
        data: newBarang
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal menambahkan barang ke inventaris.',
        error: err.message
      });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const { kode_barang, nama_barang, kategori_id, stok, satuan, lokasi_penyimpanan } = req.body;

      const updates: any = {};
      if (kode_barang !== undefined) updates.kode_barang = kode_barang.trim();
      if (nama_barang !== undefined) updates.nama_barang = nama_barang.trim();
      if (kategori_id !== undefined) updates.kategori_id = parseInt(kategori_id, 10);
      if (stok !== undefined) updates.stok = parseFloat(stok);
      if (satuan !== undefined) updates.satuan = satuan.trim();
      if (lokasi_penyimpanan !== undefined) updates.lokasi_penyimpanan = lokasi_penyimpanan.trim();

      const isUpdated = await BarangModel.update(id, updates);
      if (!isUpdated) {
        res.status(404).json({
          success: false,
          message: 'Data barang tidak ditemukan untuk diperbarui.'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Data barang berhasil diperbarui.'
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal memperbarui data barang',
        error: err.message
      });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const isDeleted = await BarangModel.delete(id);
      
      if (!isDeleted) {
        res.status(404).json({
          success: false,
          message: 'Data barang tidak ditemukan.'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Barang berhasil dihapus dari inventaris.'
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal menghapus barang',
        error: err.message
      });
    }
  }
}
