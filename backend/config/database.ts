/**
 * Database Configurations & Hybrid Engine (MySQL + Local Stateful Fallback)
 * Sistem Inventaris Barang Perkebunan
 */

import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

// Define DB Types
export interface Kategori {
  id: number;
  nama_kategori: string;
  created_at?: string;
}

export interface Barang {
  id: number;
  kode_barang: string;
  nama_barang: string;
  kategori_id: number;
  stok: number;
  satuan: string;
  lokasi_penyimpanan: string;
  created_at?: string;
}

export interface BarangMasuk {
  id: number;
  barang_id: number;
  tanggal_masuk: string;
  jumlah_masuk: number;
  keterangan: string;
  created_at?: string;
}

export interface BarangKeluar {
  id: number;
  barang_id: number;
  tanggal_keluar: string;
  jumlah_keluar: number;
  keterangan: string;
  created_at?: string;
}

// Environment Credentials
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_inventaris_perkebunan',
  port: parseInt(process.env.DB_PORT || '3306', 10),
};

// Global DB Connection Pool
let pool: mysql.Pool | null = null;
let isUsingMySQL = false;
let connectionError: string | null = null;

// Paths for fallback JSON database
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Master Initial Seeding (matching database.sql)
const initialSeed = {
  kategori: [
    { id: 1, nama_kategori: 'Pupuk & Nutrisi' },
    { id: 2, nama_kategori: 'Pestisida & Herbisida' },
    { id: 3, nama_kategori: 'Bibit & Tanaman' },
    { id: 4, nama_kategori: 'Alat Pelindung Diri (APD)' },
    { id: 5, nama_kategori: 'Suku Cadang Mesin Kebun' }
  ],
  barang: [
    { id: 1, kode_barang: 'BRG001', nama_barang: 'Pupuk NPK Mutiara 16-16-16', kategori_id: 1, stok: 155, satuan: 'Sak', lokasi_penyimpanan: 'Gudang Pupuk Barat' },
    { id: 2, kode_barang: 'BRG002', nama_barang: 'Herbisida RoundUp 486 SL', kategori_id: 2, stok: 110, satuan: 'Liter', lokasi_penyimpanan: 'Gudang Kimia Utara' },
    { id: 3, kode_barang: 'BRG003', nama_barang: 'Bibit Sawit Unggul DxS Chalmer', kategori_id: 3, stok: 700, satuan: 'Pohon', lokasi_penyimpanan: 'Pembibitan Blok C' },
    { id: 4, kode_barang: 'BRG004', nama_barang: 'Sepatu Boot Karet Hijau', kategori_id: 4, stok: 30, satuan: 'Pasang', lokasi_penyimpanan: 'Gudang APD Utama' },
    { id: 5, kode_barang: 'BRG005', nama_barang: 'Mata Pisau Egrek Sawit', kategori_id: 5, stok: 25, satuan: 'Pcs', lokasi_penyimpanan: 'Gudang Perkakas Barat' }
  ],
  barang_masuk: [
    { id: 1, barang_id: 1, tanggal_masuk: '2026-06-01', jumlah_masuk: 100, keterangan: 'Restock bulanan dari supplier utama' },
    { id: 2, barang_id: 2, tanggal_masuk: '2026-06-05', jumlah_masuk: 40, keterangan: 'Pembelian darurat penanganan gulma' },
    { id: 3, barang_id: 3, tanggal_masuk: '2026-06-10', jumlah_masuk: 200, keterangan: 'Bibit tambahan sertifikasi Socfindo' }
  ],
  barang_keluar: [
    { id: 1, barang_id: 1, tanggal_keluar: '2026-06-12', jumlah_keluar: 30, keterangan: 'Pemupukan kelapa sawit Blok B' },
    { id: 2, barang_id: 2, tanggal_keluar: '2026-06-14', jumlah_keluar: 15, keterangan: 'Penyemprotan herbisida piringan sawit' }
  ]
};

// Initialize DB Engine
export async function initializeDatabase() {
  // 1. Try to initialize MySQL if DB_HOST is explicitly configured
  if (process.env.DB_HOST) {
    try {
      console.log(`Menghubungkan ke database MySQL di ${dbConfig.host}:${dbConfig.port}...`);
      pool = mysql.createPool({
        ...dbConfig,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });

      // Test connection
      const connection = await pool.getConnection();
      console.log('✅ Koneksi MySQL berhasil tersambung!');
      connection.release();
      isUsingMySQL = true;
      connectionError = null;
      return;
    } catch (err: any) {
      console.warn('❌ Gagal tersambung ke MySQL. Pesan:', err.message);
      connectionError = err.message;
      pool = null;
      isUsingMySQL = false;
    }
  } else {
    console.log('ℹ️ DB_HOST tidak dideklarasikan. Menggunakan database lokal (JSON Fallback DB) untuk kelancaran presentasi.');
  }

  // 2. Fallback to Local JSON Storage Setup
  isUsingMySQL = false;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(initialSeed, null, 2), 'utf-8');
      console.log('✅ Fallback database lokal (db.json) berhasil dibuat dengan data sampel!');
    } else {
      // Validate contents
      try {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        JSON.parse(fileContent);
        console.log('✅ Fallback database lokal (db.json) terbaca dengan sukses!');
      } catch {
        fs.writeFileSync(DB_FILE, JSON.stringify(initialSeed, null, 2), 'utf-8');
        console.log('🔄 Data DB lokal rusak, mereset ulang dengan data sampel.');
      }
    }
  } catch (err: any) {
    console.error('❌ Gagal membuat atau membaca db.json:', err.message);
  }
}

// Database helper functions mapped to both implementations
export const db = {
  isMySQL: () => isUsingMySQL,
  getConnectionError: () => connectionError,
  getConfig: () => dbConfig,

  // Read data
  getData: () => {
    if (isUsingMySQL) {
      throw new Error('This operation should use SQL commands instead.');
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  },

  // Save fallback data
  saveData: (data: any) => {
    if (isUsingMySQL) return;
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  },

  // Running arbitrary queries directly (for MySQL)
  query: async (sql: string, params?: any[]): Promise<any> => {
    if (isUsingMySQL && pool) {
      const [results] = await pool.query(sql, params);
      return results;
    }
    throw new Error('MySQL is not enabled or connection pool is down.');
  }
};
