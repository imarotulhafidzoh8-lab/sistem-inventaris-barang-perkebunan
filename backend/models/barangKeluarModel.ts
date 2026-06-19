import { db, BarangKeluar } from '../config/database';

export interface BarangKeluarWithDetails extends BarangKeluar {
  nama_barang?: string;
  kode_barang?: string;
  satuan?: string;
}

export class BarangKeluarModel {
  /**
   * Ambil semua transaksi barang keluar beserta informasi detail barang (JOIN)
   */
  static async getAll(): Promise<BarangKeluarWithDetails[]> {
    if (db.isMySQL()) {
      const sql = `
        SELECT bk.*, b.nama_barang, b.kode_barang, b.satuan
        FROM barang_keluar bk
        INNER JOIN barang b ON bk.barang_id = b.id
        ORDER BY bk.tanggal_keluar DESC, bk.id DESC
      `;
      return await db.query(sql) as BarangKeluarWithDetails[];
    } else {
      const data = db.getData();
      return (data.barang_keluar || []).map((bk: any) => {
        const b = data.barang.find((x: any) => x.id === bk.barang_id);
        return {
          ...bk,
          nama_barang: b ? b.nama_barang : 'Barang Dihapus',
          kode_barang: b ? b.kode_barang : 'N/A',
          satuan: b ? b.satuan : ''
        };
      }).sort(
  (a: BarangKeluarWithDetails, b: BarangKeluarWithDetails) =>
    new Date(b.tanggal_keluar).getTime() -
    new Date(a.tanggal_keluar).getTime()
);
}
  }

  /**
   * Ambil transaksi keluar berdasarkan ID
   */
  static async getById(id: number): Promise<BarangKeluarWithDetails | null> {
    if (db.isMySQL()) {
      const sql = `
        SELECT bk.*, b.nama_barang, b.kode_barang, b.satuan
        FROM barang_keluar bk
        INNER JOIN barang b ON bk.barang_id = b.id
        WHERE bk.id = ?
      `;
      const results = await db.query(sql, [id]) as BarangKeluarWithDetails[];
      return results.length > 0 ? results[0] : null;
    } else {
      const data = db.getData();
      const bk = data.barang_keluar.find((x: any) => x.id === id);
      if (!bk) return null;

      const b = data.barang.find((x: any) => x.id === bk.barang_id);
      return {
        ...bk,
        nama_barang: b ? b.nama_barang : 'Barang Dihapus',
        kode_barang: b ? b.kode_barang : 'N/A',
        satuan: b ? b.satuan : ''
      };
    }
  }

  /**
   * Catat transaksi barang keluar baru dengan validasi kecukupan stok.
   * NOTE: Di MYSQL, penurunan stok ditangani secara otomatis oleh TRIGGER `setelah_barang_keluar_insert`.
   */
  static async create(payload: Omit<BarangKeluar, 'id'>): Promise<BarangKeluar> {
    const { barang_id, tanggal_keluar, jumlah_keluar, keterangan } = payload;
    const qty = Number(jumlah_keluar);

    if (qty <= 0) {
      throw new Error('Jumlah barang keluar harus bernilai positif (> 0).');
    }

    if (db.isMySQL()) {
      // 1. Check if item exists and fetch current stock
      const checkSql = 'SELECT stok, nama_barang FROM barang WHERE id = ?';
      const checkResult = await db.query(checkSql, [barang_id]) as any[];
      if (checkResult.length === 0) {
        throw new Error('Data barang tidak ditemukan.');
      }

      const item = checkResult[0];
      if (item.stok < qty) {
        throw new Error(`Stok barang '${item.nama_barang}' tidak mencukupi. Stok saat ini: ${item.stok}.`);
      }

      // 2. Insert record
      const sql = `
        INSERT INTO barang_keluar (barang_id, tanggal_keluar, jumlah_keluar, keterangan)
        VALUES (?, ?, ?, ?)
      `;
      const result = await db.query(sql, [barang_id, tanggal_keluar, qty, keterangan || null]);
      return { id: result.insertId, ...payload, jumlah_keluar: qty };
    } else {
      const data = db.getData();
      
      // Check item
      const itemIndex = data.barang.findIndex((x: any) => x.id === Number(barang_id));
      if (itemIndex === -1) {
        throw new Error('Data barang tidak ditemukan.');
      }

      const item = data.barang[itemIndex];
      if (item.stok < qty) {
        throw new Error(`Stok barang '${item.nama_barang}' tidak mencukupi. Stok saat ini: ${item.stok}.`);
      }

      const currentMaxId = data.barang_keluar.reduce((max: number, x: any) => x.id > max ? x.id : max, 0);
      const newId = currentMaxId + 1;

      const newRecord: BarangKeluar = {
        id: newId,
        barang_id: Number(barang_id),
        tanggal_keluar,
        jumlah_keluar: qty,
        keterangan: keterangan || '',
        created_at: new Date().toISOString()
      };

      // Simulasikan trigger: decrease stock di barang
      data.barang[itemIndex].stok -= qty;
      
      // Simpan transaksi
      data.barang_keluar.push(newRecord);
      db.saveData(data);
      return newRecord;
    }
  }

  /**
   * Mengubah catatan/jumlah barang keluar
   * NOTE: Di MYSQL, perubahan stok otomatis dikalkulasi oleh TRIGGER `setelah_barang_keluar_update`.
   */
  static async update(id: number, payload: Partial<Omit<BarangKeluar, 'id'>>): Promise<boolean> {
    if (db.isMySQL()) {
      // Ambil data transaksi lama
      const existing = await this.getById(id);
      if (!existing) return false;

      // Jika jumlah diupdate, validasi ketersediaan stok baru
      if (payload.jumlah_keluar !== undefined && Number(payload.jumlah_keluar) !== existing.jumlah_keluar) {
        const newQty = Number(payload.jumlah_keluar);
        if (newQty <= 0) throw new Error('Jumlah keluar harus bernilai positif.');

        // Get barang stock to check potential overflow
        const barangSql = 'SELECT stok FROM barang WHERE id = ?';
        const barResult = await db.query(barangSql, [existing.barang_id]) as any[];
        if (barResult.length > 0) {
          const currentTotalStok = barResult[0].stok + existing.jumlah_keluar; // total before this exit transaction
          if (currentTotalStok < newQty) {
            throw new Error(`Perubahan ditolak. Kebutuhan stok (${newQty}) melebihi stok yang tersedia (${currentTotalStok}).`);
          }
        }
      }

      const fields: string[] = [];
      const values: any[] = [];

      Object.entries(payload).forEach(([key, val]) => {
        fields.push(`${key} = ?`);
        values.push(val);
      });

      if (fields.length === 0) return false;

      values.push(id);
      const sql = `UPDATE barang_keluar SET ${fields.join(', ')} WHERE id = ?`;
      const result = await db.query(sql, values);
      return result.affectedRows > 0;
    } else {
      const data = db.getData();
      const index = data.barang_keluar.findIndex((x: any) => x.id === id);
      if (index === -1) return false;

      const oldRecord = data.barang_keluar[index];
      const updatedRecord = { ...oldRecord };

      if (payload.barang_id !== undefined && payload.barang_id !== oldRecord.barang_id) {
        throw new Error('ID Barang pada log transaksi keluar tidak diperkenankan untuk diubah.');
      }

      if (payload.tanggal_keluar !== undefined) updatedRecord.tanggal_keluar = payload.tanggal_keluar;
      if (payload.keterangan !== undefined) updatedRecord.keterangan = payload.keterangan;

      if (payload.jumlah_keluar !== undefined && Number(payload.jumlah_keluar) !== oldRecord.jumlah_keluar) {
        const newQty = Number(payload.jumlah_keluar);
        if (newQty <= 0) throw new Error('Jumlah keluar harus bernilai positif.');

        const itemIdx = data.barang.findIndex((b: any) => b.id === oldRecord.barang_id);
        if (itemIdx !== -1) {
          const availStok = data.barang[itemIdx].stok + oldRecord.jumlah_keluar;
          if (availStok < newQty) {
            throw new Error(`Perubahan ditolak. Kebutuhan stok (${newQty}) melebihi stok maksimal (${availStok}).`);
          }
          data.barang[itemIdx].stok = availStok - newQty;
        }
        updatedRecord.jumlah_keluar = newQty;
      }

      data.barang_keluar[index] = updatedRecord;
      db.saveData(data);
      return true;
    }
  }

  /**
   * Menghapus catatan barang keluar
   * NOTE: Di MYSQL, pengembalian stok akibat pembatalan transaksi dilakukan TRIGGER `setelah_barang_keluar_delete`.
   */
  static async delete(id: number): Promise<boolean> {
    if (db.isMySQL()) {
      const sql = 'DELETE FROM barang_keluar WHERE id = ?';
      const result = await db.query(sql, [id]);
      return result.affectedRows > 0;
    } else {
      const data = db.getData();
      const index = data.barang_keluar.findIndex((x: any) => x.id === id);
      if (index === -1) return false;

      const oldRecord = data.barang_keluar[index];

      // Simulasikan trigger setelah_barang_keluar_delete: kembalikan stok!
      const itemIdx = data.barang.findIndex((b: any) => b.id === oldRecord.barang_id);
      if (itemIdx !== -1) {
        data.barang[itemIdx].stok += oldRecord.jumlah_keluar;
      }

      data.barang_keluar.splice(index, 1);
      db.saveData(data);
      return true;
    }
  }
}
