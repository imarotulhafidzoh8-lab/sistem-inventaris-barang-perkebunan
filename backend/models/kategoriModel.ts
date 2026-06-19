import { db, Kategori } from '../config/database';

export class KategoriModel {
  /**
   * Mengambil semua kategori
   */
  static async getAll(): Promise<Kategori[]> {
    if (db.isMySQL()) {
      try {
        const sql = 'SELECT * FROM kategori ORDER BY id ASC';
        return await db.query(sql) as Kategori[];
      } catch (err: any) {
        console.error('MySQL Error in KategoriModel.getAll:', err);
        throw err;
      }
    } else {
      // Fallback
      const data = db.getData();
      return data.kategori || [];
    }
  }

  /**
   * Mengambil kategori berdasarkan ID
   */
  static async getById(id: number): Promise<Kategori | null> {
    if (db.isMySQL()) {
      const sql = 'SELECT * FROM kategori WHERE id = ?';
      const results = await db.query(sql, [id]) as Kategori[];
      return results.length > 0 ? results[0] : null;
    } else {
      const data = db.getData();
      const cat = data.kategori.find((k: any) => k.id === id);
      return cat || null;
    }
  }

  /**
   * Menambahkan kategori baru
   */
  static async create(nama_kategori: string): Promise<Kategori> {
    if (db.isMySQL()) {
      const sql = 'INSERT INTO kategori (nama_kategori) VALUES (?)';
      const result = await db.query(sql, [nama_kategori]);
      const insertId = result.insertId;
      return { id: insertId, nama_kategori };
    } else {
      const data = db.getData();
      const currentMaxId = data.kategori.reduce((max: number, k: any) => k.id > max ? k.id : max, 0);
      const newId = currentMaxId + 1;
      
      // Check unique constraint
      const exists = data.kategori.some((k: any) => k.nama_kategori.toLowerCase() === nama_kategori.toLowerCase());
      if (exists) {
        throw new Error('Kategori dengan nama tersebut sudah ada.');
      }

      const newKategori: Kategori = {
        id: newId,
        nama_kategori,
        created_at: new Date().toISOString()
      };
      
      data.kategori.push(newKategori);
      db.saveData(data);
      return newKategori;
    }
  }

  /**
   * Mengubah nama kategori berdasarkan ID
   */
  static async update(id: number, nama_kategori: string): Promise<boolean> {
    if (db.isMySQL()) {
      const sql = 'UPDATE kategori SET nama_kategori = ? WHERE id = ?';
      const result = await db.query(sql, [nama_kategori, id]);
      return result.affectedRows > 0;
    } else {
      const data = db.getData();
      const index = data.kategori.findIndex((k: any) => k.id === id);
      if (index === -1) return false;

      // Check unique constraint excluding self
      const exists = data.kategori.some((k: any) => k.nama_kategori.toLowerCase() === nama_kategori.toLowerCase() && k.id !== id);
      if (exists) {
        throw new Error('Kategori dengan nama tersebut sudah ada.');
      }

      data.kategori[index].nama_kategori = nama_kategori;
      db.saveData(data);
      return true;
    }
  }

  /**
   * Menghapus kategori berdasarkan ID
   */
  static async delete(id: number): Promise<boolean> {
    if (db.isMySQL()) {
      // Periksa dlu relasi ke tabel barang
      const checkSql = 'SELECT COUNT(*) as count FROM barang WHERE kategori_id = ?';
      const checkResult = await db.query(checkSql, [id]) as any[];
      if (checkResult[0].count > 0) {
        throw new Error('Kategori tidak dapat dihapus karena masih digunakan oleh beberapa barang.');
      }

      const sql = 'DELETE FROM kategori WHERE id = ?';
      const result = await db.query(sql, [id]);
      return result.affectedRows > 0;
    } else {
      const data = db.getData();
      
      // Periksa relasi ke barang di JSON
      const isUsed = data.barang.some((b: any) => b.kategori_id === id);
      if (isUsed) {
        throw new Error('Kategori tidak dapat dihapus karena masih digunakan oleh beberapa barang.');
      }

      const index = data.kategori.findIndex((k: any) => k.id === id);
      if (index === -1) return false;

      data.kategori.splice(index, 1);
      db.saveData(data);
      return true;
    }
  }
}
