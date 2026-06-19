import { Request, Response } from 'express';
import { KategoriModel } from '../models/kategoriModel';

export class KategoriController {
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const items = await KategoriModel.getAll();
      res.status(200).json({
        success: true,
        data: items
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil daftar kategori',
        error: err.message
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const item = await KategoriModel.getById(id);
      if (!item) {
        res.status(404).json({
          success: false,
          message: 'Kategori tidak ditemukan'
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
        message: 'Gagal mengambil detail kategori',
        error: err.message
      });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { nama_kategori } = req.body;
      if (!nama_kategori || !nama_kategori.trim()) {
        res.status(400).json({
          success: false,
          message: 'Nama kategori wajib diisi.'
        });
        return;
      }

      const newItem = await KategoriModel.create(nama_kategori.trim());
      res.status(201).json({
        success: true,
        message: 'Kategori berhasil ditambahkan',
        data: newItem
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal menambahkan kategori',
        error: err.message
      });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const { nama_kategori } = req.body;

      if (!nama_kategori || !nama_kategori.trim()) {
        res.status(400).json({
          success: false,
          message: 'Nama kategori wajib diisi.'
        });
        return;
      }

      const isUpdated = await KategoriModel.update(id, nama_kategori.trim());
      if (!isUpdated) {
        res.status(404).json({
          success: false,
          message: 'Kategori tidak ditemukan untuk diperbarui.'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Kategori berhasil diperbarui.'
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: 'Gagal memperbarui kategori',
        error: err.message
      });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const isDeleted = await KategoriModel.delete(id);
      
      if (!isDeleted) {
        res.status(404).json({
          success: false,
          message: 'Kategori tidak ditemukan.'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Kategori berhasil dihapus.'
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        message: err.message || 'Gagal menghapus kategori'
      });
    }
  }
}
