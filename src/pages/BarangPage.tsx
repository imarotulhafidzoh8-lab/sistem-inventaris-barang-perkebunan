import React, { useEffect, useState } from 'react';
import { apiService } from '../services/apiService';
import { Barang, Kategori } from '../types';
import { 
  Package, 
  Plus, 
  Pencil, 
  Trash2, 
  X, 
  Search, 
  AlertCircle, 
  Check, 
  Warehouse, 
  Tag, 
  Sparkles,
  ChevronDown
} from 'lucide-react';

interface BarangPageProps {
  onUpdateTrigger: () => void;
}

export function BarangPage({ onUpdateTrigger }: BarangPageProps) {
  const [items, setItems] = useState<Barang[]>([]);
  const [categories, setCategories] = useState<Kategori[]>([]);
  const [loading, setLoading] = useState(true);
  
  // UI Messaging
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  // Form Modals / Expandable States
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Barang | null>(null);

  // Form Fields
  const [kodeBarang, setKodeBarang] = useState('');
  const [namaBarang, setNamaBarang] = useState('');
  const [kategoriId, setKategoriId] = useState('');
  const [stok, setStok] = useState('0');
  const [satuan, setSatuan] = useState('Sak');
  const [lokasiPenyimpanan, setLokasiPenyimpanan] = useState('');

  // Sizable option units
  const listSatuan = ['Sak', 'Liter', 'Kg', 'Pcs', 'Pasang', 'Pohon', 'Unit', 'Box', 'Meter'];

  const loadData = async () => {
    try {
      setLoading(true);
      const [allItems, allCategories] = await Promise.all([
        apiService.getBarangList(),
        apiService.getKategoriList()
      ]);
      setItems(allItems);
      setCategories(allCategories);
      setErrorMsg(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Gagal memuat log data barang atau kategori.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddForm = () => {
    setEditingItem(null);
    setErrorMsg(null);
    
    // Auto generate suggestion code
    const generatedCode = autoGenerateCode();
    setKodeBarang(generatedCode);
    setNamaBarang('');
    setKategoriId(categories.length > 0 ? categories[0].id.toString() : '');
    setStok('0');
    setSatuan('Sak');
    setLokasiPenyimpanan('');
    setShowForm(true);
  };

  const openEditForm = (item: Barang) => {
    setEditingItem(item);
    setErrorMsg(null);
    setKodeBarang(item.kode_barang);
    setNamaBarang(item.nama_barang);
    setKategoriId(item.kategori_id.toString());
    setStok(item.stok.toString());
    setSatuan(item.satuan);
    setLokasiPenyimpanan(item.lokasi_penyimpanan);
    setShowForm(true);
  };

  const autoGenerateCode = (): string => {
    if (items.length === 0) return 'BRG001';
    
    // find max serial
    const codes = items.map(x => {
      const numPart = x.kode_barang.replace(/\D/g, '');
      return numPart ? parseInt(numPart, 10) : 0;
    });

    const maxCode = Math.max(...codes, 0);
    const nextCode = maxCode + 1;
    // pad with zeros, e.g. BRG008
    return `BRG${nextCode.toString().padStart(3, '0')}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validation
    if (!kodeBarang.trim()) return setErrorMsg('Kode barang wajib ditentukan.');
    if (!namaBarang.trim()) return setErrorMsg('Nama barang wajib diisi.');
    if (!kategoriId) return setErrorMsg('Silakan pilih salah satu kategori.');
    if (!lokasiPenyimpanan.trim()) return setErrorMsg('Tempat penyimpanan barang harus diisi.');
    if (isNaN(Number(stok)) || Number(stok) < 0) return setErrorMsg('Stok awal tidak boleh bernilai negatif.');

    const payload = {
      kode_barang: kodeBarang.trim().toUpperCase(),
      nama_barang: namaBarang.trim(),
      kategori_id: parseInt(kategoriId, 10),
      stok: parseInt(stok, 10) || 0,
      satuan,
      lokasi_penyimpanan: lokasiPenyimpanan.trim()
    };

    try {
      if (editingItem) {
        // Update
        await apiService.updateBarang(editingItem.id, payload);
        showToast('Data barang berhasil diperbarui!');
      } else {
        // Create
        await apiService.createBarang(payload);
        showToast('Barang baru berhasil ditambahkan!');
      }
      setShowForm(false);
      loadData();
      onUpdateTrigger(); // Refresh Dashboard stats
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menyimpan perubahan barang.');
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Hapus barang "${name}" dari gudang inventaris?\nSemua log transaksi masuk/keluar terkait barang ini juga akan terhapus!`)) {
      return;
    }

    try {
      await apiService.deleteBarang(id);
      showToast('Barang berhasil dihapus.');
      loadData();
      onUpdateTrigger();
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menghapus barang.');
    }
  };

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  // Filter application
  const filteredItems = items.filter((item) => {
    const matchesSearch = 
      item.nama_barang.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.kode_barang.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.lokasi_penyimpanan.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = 
      selectedCategoryFilter === 'all' || 
      item.kategori_id.toString() === selectedCategoryFilter;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-6">
      
      {/* Top Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Registrasi Inventaris Barang</h2>
            <p className="text-xs text-gray-500 mt-0.5">Pantau nama barang, sisa stok, satuan kemasan, dan letak penataan gudang penyimpanan.</p>
          </div>
        </div>
        
        <button
          onClick={openAddForm}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition shadow-xs self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Tambah Barang Baru
        </button>
      </div>

      {/* Messages */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-lg flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-sm px-4 py-3 rounded-lg flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-gray-400 hover:text-gray-600 text-xs">Abaikan</button>
        </div>
      )}

      {/* Expandable Dialog Form Modal Overlay */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 p-6 animate-scale-up space-y-4">
            
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900 text-lg">
                {editingItem ? 'Edit Data Barang Kebun' : 'Daftarkan Barang Baru'}
              </h3>
              <button 
                onClick={() => setShowForm(false)} 
                className="p-1.5 hover:bg-gray-100 text-gray-400 hover:text-gray-600 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-150 text-red-800 text-xs p-3 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              
              {/* Row 1: Kode & Satuan */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide flex items-center gap-1">
                    Kode Barang <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      required
                      placeholder="Contoh: BRG001"
                      value={kodeBarang}
                      onChange={(e) => setKodeBarang(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-mono"
                    />
                    {!editingItem && (
                      <button
                        type="button"
                        onClick={() => setKodeBarang(autoGenerateCode())}
                        className="px-2.5 bg-gray-100 hover:bg-emerald-50 text-emerald-800 font-semibold text-xs rounded-lg border border-gray-200 transition flex items-center gap-1 shrink-0"
                        title="Auto-generate Code"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Gen
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Satuan Takaran <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={satuan}
                    onChange={(e) => setSatuan(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  >
                    {listSatuan.map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Nama Barang */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                  Nama Barang Perkebunan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Pupuk Organik Cair Bio-N"
                  value={namaBarang}
                  onChange={(e) => setNamaBarang(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Row 3: Kategori Dropdown */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                  Kategori Kelompok <span className="text-red-500">*</span>
                </label>
                {categories.length === 0 ? (
                  <div className="text-xs text-amber-600 bg-amber-50 p-2 border border-amber-200 rounded-lg flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Belum ada kategori terdaftar. Daftarkan kategori terlebih dahulu di tab Kategori!</span>
                  </div>
                ) : (
                  <select
                    required
                    value={kategoriId}
                    onChange={(e) => setKategoriId(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="" disabled>-- Pilih Kategori --</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.nama_kategori}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Row 4: Stok Awal & Lokasi */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    {editingItem ? 'Jumlah Stok' : 'Stok Awal'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="0"
                    value={stok}
                    onChange={(e) => setStok(e.target.value)}
                    disabled={!!editingItem} // let transactions handle stocks editing
                    className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100 disabled:text-gray-500 font-mono font-semibold"
                  />
                  {editingItem && (
                    <span className="text-[10px] text-gray-400 leading-snug block">
                      Edit via Transaksi Masuk/Keluar untuk sinkronisasi.
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Lokasi Penyimpanan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Gudang B Selatan"
                    value={lokasiPenyimpanan}
                    onChange={(e) => setLokasiPenyimpanan(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Submission buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium text-xs rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={categories.length === 0}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition shadow-xs disabled:opacity-50"
                >
                  Simpan Barang
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Database Filters Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-gray-50 p-4 rounded-xl">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          {/* Search */}
          <div className="relative flex-1 sm:w-64">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode, nama, atau lokasi..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Category Selector */}
          <div className="relative">
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="appearance-none w-full bg-white border border-gray-200 rounded-xl py-2 pl-4 pr-10 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.nama_kategori}</option>
              ))}
            </select>
            <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 pointer-events-none">
              <ChevronDown className="w-4 h-4" />
            </span>
          </div>
        </div>

        <div className="text-xs text-gray-400 shrink-0 self-start md:self-center">
          Menampilkan <span className="font-bold text-gray-700">{filteredItems.length}</span> / {items.length} barang
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500 text-sm animate-pulse">Menghubungkan ke server basis data perkebunan...</div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-gray-50 rounded-xl py-14 text-center text-gray-400 border border-dashed border-gray-200">
          <p className="text-sm font-medium">Data barang kosong / tidak ditemukan.</p>
          <p className="text-xs text-gray-400 mt-1">Coba bersihkan filter pencarian atau daftarkan beberapa barang baru.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs text-gray-400 uppercase font-semibold">
                <th className="p-4">Kode</th>
                <th className="p-4">Nama Barang</th>
                <th className="p-4">Kategori kelompok</th>
                <th className="p-4 text-center">Posisi Gudang</th>
                <th className="p-4 text-right">Stok Saat Ini</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {filteredItems.map((item) => {
                const isCriticalStock = item.stok <= 40;

                return (
                  <tr key={item.id} className="hover:bg-emerald-50/20 transition-colors">
                    {/* Code */}
                    <td className="p-4 font-mono text-xs font-bold text-gray-600">
                      {item.kode_barang}
                    </td>

                    {/* Name */}
                    <td className="p-4">
                      <div className="font-semibold text-gray-950 font-sans">{item.nama_barang}</div>
                    </td>

                    {/* Cat */}
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 text-xs bg-emerald-50 text-emerald-800 font-semibold px-2.5 py-0.5 rounded-full">
                        <Tag className="w-3 h-3 text-emerald-600" />
                        {item.nama_kategori}
                      </span>
                    </td>

                    {/* Storage Location */}
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center gap-1 text-xs text-gray-600">
                        <Warehouse className="w-3.5 h-3.5 text-gray-400" />
                        {item.lokasi_penyimpanan}
                      </span>
                    </td>

                    {/* Stocks with alarming logic */}
                    <td className="p-4 text-right font-mono">
                      <div className="font-bold flex items-center justify-end gap-1.5">
                        {isCriticalStock && (
                          <span 
                            className="w-2 h-2 rounded-full bg-amber-500 animate-ping inline-block" 
                            title="Stok Kritis (≤ 40)"
                          />
                        )}
                        <span className={isCriticalStock ? 'text-amber-600 font-bold' : 'text-gray-900 font-semibold'}>
                          {item.stok}
                        </span>
                        <span className="text-xs font-normal text-gray-400 font-sans">{item.satuan}</span>
                      </div>
                    </td>

                    {/* Controls */}
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => openEditForm(item)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Ubah rincian"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item.nama_barang)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Hapus permanen"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
