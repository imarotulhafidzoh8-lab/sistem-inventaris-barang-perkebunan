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
  nama_kategori?: string;
  created_at?: string;
}

export interface BarangMasuk {
  id: number;
  barang_id: number;
  tanggal_masuk: string;
  jumlah_masuk: number;
  keterangan: string;
  nama_barang?: string;
  kode_barang?: string;
  satuan?: string;
  created_at?: string;
}

export interface BarangKeluar {
  id: number;
  barang_id: number;
  tanggal_keluar: string;
  jumlah_keluar: number;
  keterangan: string;
  nama_barang?: string;
  kode_barang?: string;
  satuan?: string;
  created_at?: string;
}

export interface DashboardStats {
  totalBarang: number;
  totalKategori: number;
  barangMasuk: {
    count: number;
    totalQty: number;
  };
  barangKeluar: {
    count: number;
    totalQty: number;
  };
  activeDB: string;
  connectionError: string | null;
  dbConfig: {
    host: string;
    database: string;
  } | null;
}
