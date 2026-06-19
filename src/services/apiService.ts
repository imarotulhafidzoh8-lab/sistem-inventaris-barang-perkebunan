import { Kategori, Barang, BarangMasuk, BarangKeluar, DashboardStats } from '../types';

const BASE_URL = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });

  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Terjadi kesalahan sistem.');
  }

  return result.data as T;
}

export const apiService = {
  // 1. Dashboard Stats
  getDashboardStats: () => request<DashboardStats>('/dashboard'),

  // 2. Kategori Services (CRUD)
  getKategoriList: () => request<Kategori[]>('/kategori'),
  getKategoriById: (id: number) => request<Kategori>(`/kategori/${id}`),
  createKategori: (nama_kategori: string) => 
    request<Kategori>('/kategori', {
      method: 'POST',
      body: JSON.stringify({ nama_kategori }),
    }),
  updateKategori: (id: number, nama_kategori: string) => 
    request<void>(`/kategori/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ nama_kategori }),
    }),
  deleteKategori: (id: number) => 
    request<void>(`/kategori/${id}`, {
      method: 'DELETE',
    }),

  // 3. Barang Services (CRUD)
  getBarangList: () => request<Barang[]>('/barang'),
  getBarangById: (id: number) => request<Barang>(`/barang/${id}`),
  createBarang: (payload: Omit<Barang, 'id' | 'nama_kategori'>) => 
    request<Barang>('/barang', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateBarang: (id: number, payload: Partial<Omit<Barang, 'id' | 'nama_kategori'>>) => 
    request<void>(`/barang/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteBarang: (id: number) => 
    request<void>(`/barang/${id}`, {
      method: 'DELETE',
    }),

  // 4. Barang Masuk Services (CRUD)
  getBarangMasukList: () => request<BarangMasuk[]>('/barang-masuk'),
  getBarangMasukById: (id: number) => request<BarangMasuk>(`/barang-masuk/${id}`),
  createBarangMasuk: (payload: Omit<BarangMasuk, 'id' | 'nama_barang' | 'kode_barang' | 'satuan'>) => 
    request<BarangMasuk>('/barang-masuk', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateBarangMasuk: (id: number, payload: { tanggal_masuk?: string; jumlah_masuk?: number; keterangan?: string }) => 
    request<void>(`/barang-masuk/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteBarangMasuk: (id: number) => 
    request<void>(`/barang-masuk/${id}`, {
      method: 'DELETE',
    }),

  // 5. Barang Keluar Services (CRUD)
  getBarangKeluarList: () => request<BarangKeluar[]>('/barang-keluar'),
  getBarangKeluarById: (id: number) => request<BarangKeluar>(`/barang-keluar/${id}`),
  createBarangKeluar: (payload: Omit<BarangKeluar, 'id' | 'nama_barang' | 'kode_barang' | 'satuan'>) => 
    request<BarangKeluar>('/barang-keluar', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateBarangKeluar: (id: number, payload: { tanggal_keluar?: string; jumlah_keluar?: number; keterangan?: string }) => 
    request<void>(`/barang-keluar/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteBarangKeluar: (id: number) => 
    request<void>(`/barang-keluar/${id}`, {
      method: 'DELETE',
    }),
};
