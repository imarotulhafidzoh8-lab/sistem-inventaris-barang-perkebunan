import { db, BarangMasuk } from '../config/database';
import { BarangModel } from './barangModel';

export interface BarangMasukWithDetails extends BarangMasuk {
  nama_barang?: string;
  kode_barang?: string;
  satuan?: string;
}

export class BarangMasukModel {
  /**
   * Ambil semua transaksi barang masuk beserta informasi detail barang (JOIN)
   */
  static async getAll(): Promise<BarangMasukWithDetails[]> {
    if (db.isMySQL()) {
      const sql = `
        SELECT bm.*, b.nama_barang, b.kode_barang, b.satuan
        FROM barang_masuk bm
        INNER JOIN barang b ON bm.barang_id = b.id
        ORDER BY bm.tanggal_masuk DESC, bm.id DESC
      `;
      return await db.query(sql) as BarangMasukWithDetails[];
    } else {
      const data = db.getData();
      return (data.barang_masuk || []).map((bm: any) => {
        const b = data.barang.find((x: any) => x.id === bm.barang_id);
        return {
          ...bm,
          nama_barang: b ? b.nama_barang : 'Barang Dihapus',
          kode_barang: b ? b.kode_barang : 'N/A',
          satuan: b ? b.satuan : ''
        };
      }).sort((a, b) => new Date(b.tanggal_masuk).getTime() - new Date(a.tanggal_masuk).getTime());
    }
  }

  /**
   * Ambil transaksi masuk berdasarkan ID
   */
  static async getById(id: number): Promise<BarangMasukWithDetails | null> {
    if (db.isMySQL()) {
      const sql = `
        SELECT bm.*, b.nama_barang, b.kode_barang, b.satuan
        FROM barang_masuk bm
        INNER JOIN barang b ON bm.barang_id = b.id
        WHERE bm.id = ?
      `;
      const results = await db.query(sql, [id]) as BarangMasukWithDetails[];
      return results.length > 0 ? results[0] : null;
    } else {
      const data = db.getData();
      const bm = data.barang_masuk.find((x: any) => x.id === id);
      if (!bm) return null;

      const b = data.barang.find((x: any) => x.id === bm.barang_id);
      return {
        ...bm,
        nama_barang: b ? b.nama_barang : 'Barang Dihapus',
        kode_barang: b ? b.kode_barang : 'N/A',
        satuan: b ? b.satuan : ''
      };
    }
  }

  /**
   * Catat transaksi barang masuk baru
   * NOTE: Di MYSQL, kenaikan stok ditangani secara otomatis oleh db TRIGGER `setelah_barang_masuk_insert`.
   */
  static async create(payload: Omit<BarangMasuk, 'id'>): Promise<BarangMasuk> {
    const { barang_id, tanggal_masuk, jumlah_masuk, keterangan } = payload;
    const qty = Number(jumlah_masuk);

    if (qty <= 0) {
      throw new Error('Jumlah barang masuk harus bernilai positif (> 0).');
    }

    if (db.isMySQL()) {
      // 1. Check if item exists
      const checkSql = 'SELECT id FROM barang WHERE id = ?';
      const checkResult = await db.query(checkSql, [barang_id]) as any[];
      if (checkResult.length === 0) {
        throw new Error('Data barang tidak ditemukan.');
      }

      // 2. Insert record
      const sql = `
        INSERT INTO barang_masuk (barang_id, tanggal_masuk, jumlah_masuk, keterangan)
        VALUES (?, ?, ?, ?)
      `;
      const result = await db.query(sql, [barang_id, tanggal_masuk, qty, keterangan || null]);
      return { id: result.insertId, ...payload, jumlah_masuk: qty };
    } else {
      const data = db.getData();
      
      // Check item
      const itemIndex = data.barang.findIndex((x: any) => x.id === Number(barang_id));
      if (itemIndex === -1) {
        throw new Error('Data barang tidak ditemukan.');
      }

      const currentMaxId = data.barang_masuk.reduce((max: number, x: any) => x.id > max ? x.id : max, 0);
      const newId = currentMaxId + 1;

      const newRecord: BarangMasuk = {
        id: newId,
        barang_id: Number(barang_id),
        tanggal_masuk,
        jumlah_masuk: qty,
        keterangan: keterangan || '',
        created_at: new Date().toISOString()
      };

      // Simulasikan trigger: update stock di barang
      data.barang[itemIndex].stok += qty;
      
      // Simpan transaksi
      data.barang_masuk.push(newRecord);
      db.saveData(data);
      return newRecord;
    }
  }

  /**
   * Mengubah catatan/jumlah barang masuk
   * NOTE: Di MYSQL, perubahan stok otomatis dikalkulasi oleh TRIGGER `setelah_barang_masuk_update`.
   */
  static async update(id: number, payload: Partial<Omit<BarangMasuk, 'id'>>): Promise<boolean> {
    if (db.isMySQL()) {
      // Pastikan data ada
      const existing = await this.getById(id);
      if (!existing) return false;

      const fields: string[] = [];
      const values: any[] = [];

      Object.entries(payload).forEach(([key, val]) => {
        fields.push(`${key} = ?`);
        values.push(val);
      });

      if (fields.length === 0) return false;

      values.push(id);
      const sql = `UPDATE barang_masuk SET ${fields.join(', ')} WHERE id = ?`;
      const result = await db.query(sql, values);
      return result.affectedRows > 0;
    } else {
      const data = db.getData();
      const index = data.barang_masuk.findIndex((x: any) => x.id === id);
      if (index === -1) return false;

      const oldRecord = data.barang_masuk[index];
      const updatedRecord = { ...oldRecord };

      if (payload.barang_id !== undefined && payload.barang_id !== oldRecord.barang_id) {
        throw new Error('ID Barang pada log transaksi masuk tidak diperkenankan untuk diubah.');
      }

      if (payload.tanggal_masuk !== undefined) updatedRecord.tanggal_masuk = payload.tanggal_masuk;
      if (payload.keterangan !== undefined) updatedRecord.keterangan = payload.keterangan;

      if (payload.jumlah_masuk !== undefined && Number(payload.jumlah_masuk) !== oldRecord.jumlah_masuk) {
        const newQty = Number(payload.jumlah_masuk);
        if (newQty <= 0) throw new Error('Jumlah barang masuk harus bernilai positif.');

        // Revert old trigger and apply new trigger (simulating trigger setelah_barang_masuk_update)
        const itemIdx = data.barang.findIndex((b: any) => b.id === oldRecord.barang_id);
        if (itemIdx !== -1) {
          data.barang[itemIdx].stok = data.barang[itemIdx].stok - oldRecord.jumlah_masuk + newQty;
        }
        updatedRecord.jumlah_masuk = newQty;
      }

      data.barang_masuk[index] = updatedRecord;
      db.saveData(data);
      return true;
    }
  }

  /**
   * Menghapus catatan barang masuk
   * NOTE: Di MYSQL, pengurangan stok dari pembatalan transaksi dilakukan oleh TRIGGER `setelah_barang_masuk_delete`.
   */
  static async delete(id: number): Promise<boolean> {
    if (db.isMySQL()) {
      const sql = 'DELETE FROM barang_masuk WHERE id = ?';
      const result = await db.query(sql, [id]);
      return result.affectedRows > 0;
    } else {
      const data = db.getData();
      const index = data.barang_masuk.findIndex((x: any) => x.id === id);
      if (index === -1) return false;

      const oldRecord = data.barang_masuk[index];

      // Simulasikan trigger setelah_barang_masuk_delete
      const itemIdx = data.barang.findIndex((b: any) => b.id === oldRecord.barang_id);
      if (itemIdx !== -1) {
        // Warning: if stok goes negative it means we delete incoming stock records
        data.barang[itemIdx].stok = Math.max(0, data.barang[itemIdx].stok - oldRecord.jumlah_masuk);
      }

      data.barang_masuk.splice(index, 1);
      db.saveData(data);
      return true;
    }
  }
}
