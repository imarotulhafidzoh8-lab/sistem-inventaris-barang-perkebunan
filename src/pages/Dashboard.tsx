import React, { useEffect, useState } from 'react';
import { apiService } from '../services/apiService';
import { DashboardStats, Barang, BarangMasuk, BarangKeluar } from '../types';
import { 
  Package, 
  Layers, 
  ArrowLeftRight, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Calendar,
  CheckCircle,
  Database
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (tab: string) => void;
  reloadTrigger: number;
}

export function Dashboard({ onNavigate, reloadTrigger }: DashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [lowStockItems, setLowStockItems] = useState<Barang[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const fetchedStats = await apiService.getDashboardStats();
        setStats(fetchedStats);

        const items = await apiService.getBarangList();
        // filter items whose stock is low (e.g., < 40 Pcs/Ltr/Sak)
        setLowStockItems(items.filter(item => item.stok <= 40));
        setError(null);
      } catch (err: any) {
        console.error(err);
        setError('Gagal memuat ringkasan statistik dashboard.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [reloadTrigger]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 text-sm font-medium animate-pulse">Menghitung statistik perkebunan...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-6 flex flex-col items-center text-center gap-3">
        <AlertTriangle className="w-12 h-12 text-red-500" />
        <h3 className="font-semibold text-lg">Gagal Memuat Dashboard</h3>
        <p className="text-sm max-w-md">{error || 'Koneksi ke backend bermasalah.'}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition"
        >
          Muat Ulang Halaman
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* DB HUD Status Alert Bar */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-lg ${stats.activeDB.includes('MySQL') ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
            <Database className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-gray-900 text-sm">Status Sinkronisasi Basis Data</h4>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                stats.activeDB.includes('MySQL') 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {stats.activeDB}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {stats.activeDB.includes('MySQL') 
                ? `Terhubung ke server SQL: ${stats.dbConfig?.host || 'localhost'} (DB: ${stats.dbConfig?.database || 'db_inventaris'})` 
                : 'Menjalankan engine DB lokal sandbox yang tahan error. Siap dideploy ke MySQL secara instan!'}
            </p>
          </div>
        </div>
        <div className="text-xs text-gray-400 font-mono self-end md:self-center">
          Project SQL II &bull; v1.0.0 Stable
        </div>
      </div>

      {/* Grid Cards Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* TOTAL BARANG */}
        <div 
          onClick={() => onNavigate('barang')}
          className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition duration-200 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">Total Barang</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2 font-sans group-hover:text-emerald-700 transition">
                {stats.totalBarang}
              </h3>
              <p className="text-xs text-emerald-600 mt-2 font-medium flex items-center gap-1">
                <span>Kelola data barang</span>
                <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
              </p>
            </div>
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:bg-emerald-600 group-hover:text-white transition duration-300">
              <Package className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* TOTAL KATEGORI */}
        <div 
          onClick={() => onNavigate('kategori')}
          className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition duration-200 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">Total Kategori</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2 font-sans group-hover:text-emerald-700 transition">
                {stats.totalKategori}
              </h3>
              <p className="text-xs text-emerald-600 mt-2 font-medium flex items-center gap-1">
                <span>Kelola kategori</span>
                <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
              </p>
            </div>
            <div className="p-4 bg-teal-50 text-teal-600 rounded-2xl group-hover:bg-teal-600 group-hover:text-white transition duration-300">
              <Layers className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* BARANG MASUK */}
        <div 
          onClick={() => onNavigate('masuk')}
          className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition duration-200 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">Barang Masuk</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2 font-sans">
                {stats.barangMasuk.totalQty}
              </h3>
              <p className="text-xs text-gray-500 mt-2">
                <span className="font-semibold text-emerald-600">{stats.barangMasuk.count} Kali</span> transaksi masuk
              </p>
            </div>
            <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition duration-300">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* BARANG KELUAR */}
        <div 
          onClick={() => onNavigate('keluar')}
          className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition duration-200 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">Barang Keluar</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2 font-sans">
                {stats.barangKeluar.totalQty}
              </h3>
              <p className="text-xs text-gray-500 mt-2">
                <span className="font-semibold text-red-600">{stats.barangKeluar.count} Kali</span> transaksi keluar
              </p>
            </div>
            <div className="p-4 bg-orange-50 text-orange-600 rounded-2xl group-hover:bg-orange-600 group-hover:text-white transition duration-300">
              <TrendingDown className="w-6 h-6" />
            </div>
          </div>
        </div>

      </div>

      {/* Main Section: Stok Menipis & Detail Kebun */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Low Stock Alerts (2 Columns in visual strength) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-gray-900 text-lg">Peringatan Stok Menipis</h3>
            </div>
            <span className="text-xs bg-amber-50 text-amber-800 font-semibold px-2.5 py-1 rounded-full">
              Peringatan Stok (≤ 40)
            </span>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle className="w-12 h-12 text-emerald-500 mb-2" />
              <h4 className="font-semibold text-gray-900">Semua Stok Aman</h4>
              <p className="text-xs text-gray-500 max-w-sm mt-1">
                Seluruh pasokan barang perkebunan mencukupi kebutuhan operasional harian.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 pb-2 text-xs text-gray-400 uppercase font-semibold">
                    <th className="py-3">Kode</th>
                    <th className="py-3">Nama Barang</th>
                    <th className="py-3">Kategori</th>
                    <th className="py-3 text-right">Sisa Stok</th>
                    <th className="py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-sm">
                  {lowStockItems.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3.5 font-mono text-xs font-semibold text-gray-600">{item.kode_barang}</td>
                      <td className="py-3.5 font-medium text-gray-900">{item.nama_barang}</td>
                      <td className="py-3.5">
                        <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">
                          {item.nama_kategori}
                        </span>
                      </td>
                      <td className="py-3.5 text-right font-bold text-amber-600">
                        {item.stok} <span className="text-xs font-normal text-gray-500">{item.satuan}</span>
                      </td>
                      <td className="py-3.5 text-center">
                        <button 
                          onClick={() => onNavigate('masuk')}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg transition"
                        >
                          Restock
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Plantation Briefs Card info (1 column) */}
        <div className="bg-emerald-950 text-white rounded-2xl p-6 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[300px]">
          {/* Visual abstract overlay patterns */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-800 rounded-full blur-3xl opacity-30 -mr-8 -mt-8"></div>
          
          <div className="relative z-10 space-y-4">
            <div className="bg-emerald-800/50 w-fit p-3 rounded-xl border border-emerald-700/50">
              <TrendingUp className="w-6 h-6 text-emerald-300" />
            </div>
            <h3 className="text-xl font-bold tracking-tight">Kedaulatan Logistik Perkebunan</h3>
            <p className="text-xs text-emerald-200 leading-relaxed">
              Selamat datang di portal pusat Inventarisasi Kebun Sawit & Karet Raya. Pantau ketersediaan pupuk, pestidat, dan peralatan vital agar produktivitas panen selalu terjaga pada performa optimal.
            </p>
          </div>

          <div className="relative z-10 border-t border-emerald-800/80 pt-4 mt-6">
            <div className="flex items-center justify-between text-xs text-emerald-200">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>Hari Ini:</span>
              </div>
              <span className="font-semibold text-emerald-50">
                {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
