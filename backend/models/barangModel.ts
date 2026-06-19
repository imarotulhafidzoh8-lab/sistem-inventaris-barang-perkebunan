import { db, Barang } from '../config/database';

export interface BarangWithCategory extends Barang {
  nama_kategori?: string;
}

export class BarangModel {
  /**
   * Mengambil semua barang beserta nama kategori (JOIN)
   */
  static async getAll(): Promise<BarangWithCategory[]> {
    if (db.isMySQL()) {
      try {
        const sql = `
          SELECT b.*, k.nama_kategori 
          FROM barang b
          INNER JOIN kategori k ON b.kategori_id = k.id
          ORDER BY b.id DESC
        `;
        return await db.query(sql) as BarangWithCategory[];
      } catch (err) {
        console.error('MySQL Error in BarangModel.getAll:', err);
        throw err;
      }
    } else {
      // Fallback
      const data = db.getData();
      return (data.barang || []).map((b: any) => {
        const cat = data.kategori.find((k: any) => k.id === b.kategori_id);
        return {
          ...b,
          nama_kategori: cat ? cat.nama_kategori : 'Tanpa Kategori'
        };
      });
    }
  }

  /**
   * Mengambil barang berdasarkan ID (JOIN)
   */
  static async getById(id: number): Promise<BarangWithCategory | null> {
    if (db.isMySQL()) {
      const sql = `
        SELECT b.*, k.nama_kategori 
        FROM barang b
        INNER JOIN kategori k ON b.kategori_id = k.id
        WHERE b.id = ?
      `;
      const results = await db.query(sql, [id]) as BarangWithCategory[];
      return results.length > 0 ? results[0] : null;
    } else {
      const data = db.getData();
      const b = data.barang.find((x: any) => x.id === id);
      if (!b) return null;
      
      const cat = data.kategori.find((k: any) => k.id === b.kategori_id);
      return {
        ...b,
        nama_kategori: cat ? cat.nama_kategori : 'Tanpa Kategori'
      };
    }
  }

  /**
   * Mengambil barang berdasarkan Kode Barang (Unik)
   */
  static async getByKode(kode_barang: string): Promise<Barang | null> {
    if (db.isMySQL()) {
      const sql = 'SELECT * FROM barang WHERE kode_barang = ?';
      const results = await db.query(sql, [kode_barang]) as Barang[];
      return results.length > 0 ? results[0] : null;
    } else {
      const data = db.getData();
      const b = data.barang.find((x: any) => x.kode_barang.toLowerCase() === kode_barang.toLowerCase());
      return b || null;
    }
  }

  /**
   * Menambah barang baru
   */
  static async create(payload: Omit<Barang, 'id'>): Promise<Barang> {
    const { kode_barang, nama_barang, kategori_id, stok, satuan, lokasi_penyimpanan } = payload;

    if (db.isMySQL()) {
      const sql = `
        INSERT INTO barang (kode_barang, nama_barang, kategori_id, stok, satuan, lokasi_penyimpanan)
        VALUES (?, ?, ?, ?, ?, ?)
      `;
      const result = await db.query(sql, [kode_barang, nama_barang, kategori_id, stok || 0, satuan, lokasi_penyimpanan]);
      return { id: result.insertId, ...payload };
    } else {
      const data = db.getData();
      
      // Check unique kode_barang
      const codeExists = data.barang.some((b: any) => b.kode_barang.toLowerCase() === kode_barang.toLowerCase());
      if (codeExists) {
        throw new Error(`Barang dengan kode '${kode_barang}' sudah terdaftar.`);
      }

      // Check if category exists
      const catExists = data.kategori.some((k: any) => k.id === Number(kategori_id));
      if (!catExists) {
        throw new Error('Kategori pilihan tidak ditemukan.');
      }

      const currentMaxId = data.barang.reduce((max: number, b: any) => b.id > max ? b.id : max, 0);
      const newId = currentMaxId + 1;

      const newBarang: Barang = {
        id: newId,
        kode_barang,
        nama_barang,
        kategori_id: Number(kategori_id),
        stok: Number(stok) || 0,
        satuan,
        lokasi_penyimpanan,
        created_at: new Date().toISOString()
      };

      data.barang.push(newBarang);
      db.saveData(data);
      return newBarang;
    }
  }

  /**
   * Mengubah data barang berdasarkan ID
   */
  static async update(id: number, payload: Partial<Omit<Barang, 'id'>>): Promise<boolean> {
    if (db.isMySQL()) {
      const fields: string[] = [];
      const values: any[] = [];

      Object.entries(payload).forEach(([key, val]) => {
        fields.push(`${key} = ?`);
        values.push(val);
      });

      if (fields.length === 0) return false;

      values.push(id);
      const sql = `UPDATE barang SET ${fields.join(', ')} WHERE id = ?`;
      const result = await db.query(sql, values);
      return result.affectedRows > 0;
    } else {
      const data = db.getData();
      const index = data.barang.findIndex((b: any) => b.id === id);
      if (index === -1) return false;

      const updatedItem = { ...data.barang[index] };

      // Optional property validations
      if (payload.kode_barang && payload.kode_barang.toLowerCase() !== updatedItem.kode_barang.toLowerCase()) {
        const codeExists = data.barang.some((b: any) => b.kode_barang.toLowerCase() === payload.kode_barang!.toLowerCase() && b.id !== id);
        if (codeExists) {
          throw new Error(`Barang dengan kode '${payload.kode_barang}' sudah digunakan oleh barang lain.`);
        }
        updatedItem.kode_barang = payload.kode_barang;
      }

      if (payload.kategori_id) {
        const catExists = data.kategori.some((k: any) => k.id === Number(payload.kategori_id));
        if (!catExists) {
          throw new Error('Kategori pilihan tidak ditemukan.');
        }
        updatedItem.kategori_id = Number(payload.kategori_id);
      }

      if (payload.nama_barang !== undefined) updatedItem.nama_barang = payload.nama_barang;
      if (payload.stok !== undefined) updatedItem.stok = Number(payload.stok);
      if (payload.satuan !== undefined) updatedItem.satuan = payload.satuan;
      if (payload.lokasi_penyimpanan !== undefined) updatedItem.lokasi_penyimpanan = payload.lokasi_penyimpanan;

      data.barang[index] = updatedItem;
      db.saveData(data);
      return true;
    }
  }

  /**
   * Menghapus barang berdasarkan ID
   */
  static async delete(id: number): Promise<boolean> {
    if (db.isMySQL()) {
      const sql = 'DELETE FROM barang WHERE id = ?';
      const result = await db.query(sql, [id]);
      return result.affectedRows > 0;
    } else {
      const data = db.getData();
      const index = data.barang.findIndex((b: any) => b.id === id);
      if (index === -1) return false;

      // Cascade deletes for transactions in local mode to avoid orphans
      data.barang_masuk = data.barang_masuk.filter((bm: any) => bm.barang_id !== id);
      data.barang_keluar = data.barang_keluar.filter((bk: any) => bk.barang_id !== id);

      data.barang.splice(index, 1);
      db.saveData(data);
      return true;
    }
  }
}
