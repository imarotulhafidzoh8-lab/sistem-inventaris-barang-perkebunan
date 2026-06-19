import React, { useEffect, useState } from 'react';
import { apiService } from '../services/apiService';
import { Kategori } from '../types';
import { Layers, Plus, Pencil, Trash2, X, Check, Search, AlertCircle } from 'lucide-react';

interface KategoriPageProps {
  onUpdateTrigger: () => void;
}

export function KategoriPage({ onUpdateTrigger }: KategoriPageProps) {
  const [categories, setCategories] = useState<Kategori[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // Search query
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [isAdding, setIsAdding] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  
  // Edit states
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await apiService.getKategoriList();
      setCategories(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError('Gagal memuat daftar kategori.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    try {
      await apiService.createKategori(newCategoryName);
      setNewCategoryName('');
      setIsAdding(false);
      showMessage('Kategori baru berhasil ditambahkan.', 'success');
      loadCategories();
      onUpdateTrigger(); // reload dashboard stats
    } catch (err: any) {
      showMessage(err.message || 'Gagal menambahkan kategori.', 'error');
    }
  };

  const handleUpdate = async (id: number) => {
    if (!editingName.trim()) return;

    try {
      await apiService.updateKategori(id, editingName);
      setEditingId(null);
      setEditingName('');
      showMessage('Kategori berhasil diperbarui.', 'success');
      loadCategories();
      onUpdateTrigger();
    } catch (err: any) {
      showMessage(err.message || 'Gagal mengedit nama kategori.', 'error');
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus kategori "${name}"?`)) {
      return;
    }

    try {
      await apiService.deleteKategori(id);
      showMessage('Kategori berhasil dihapus.', 'success');
      loadCategories();
      onUpdateTrigger();
    } catch (err: any) {
      // Show descriptive error e.g. Category is used by items in table.
      showMessage(err.message || 'Gagal menghapus kategori.', 'error');
    }
  };

  const showMessage = (msg: string, type: 'success' | 'error') => {
    if (type === 'success') {
      setSuccessMsg(msg);
      setError(null);
      setTimeout(() => setSuccessMsg(null), 4000);
    } else {
      setError(msg);
      // keep error until user dismisses or next action
    }
  };

  // Filter categories based on search
  const filteredCategories = categories.filter((cat) => 
    cat.nama_kategori.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-6">
      
      {/* Upper header action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Manajemen Kategori Barang</h2>
            <p className="text-xs text-gray-500 mt-0.5">Atur penggolongan komoditas, pestisida, pupuk, dan perlengkapan logistik perkebunan.</p>
          </div>
        </div>
        
        <button
          onClick={() => {
            setIsAdding(!isAdding);
            setError(null);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition shadow-xs self-start sm:self-center"
        >
          {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isAdding ? 'Tutup Form' : 'Tambah Kategori'}
        </button>
      </div>

      {/* Messages */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-lg flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-sm px-4 py-3 rounded-lg flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-gray-400 hover:text-gray-600 text-xs">Abaikan</button>
        </div>
      )}

      {/* Add New Category form expandable */}
      {isAdding && (
        <form onSubmit={handleCreate} className="p-5 bg-emerald-50/50 rounded-xl border border-emerald-100 flex flex-col sm:flex-row items-end gap-4 animate-slide-down">
          <div className="flex-1 space-y-2">
            <label className="text-xs font-semibold text-emerald-800 uppercase tracking-wider block">
              Nama Kategori Baru
            </label>
            <input
              type="text"
              required
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Contoh: Alat Panen Sabit, Pupuk Urea Mikro, Pestidat"
              className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-lg transition shadow-xs w-full sm:w-auto"
          >
            Simpan Nama
          </button>
        </form>
      )}

      {/* Filter and Search */}
      <div className="relative max-w-sm">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama kategori..."
          className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500 text-sm">Sedang memuat data kategori...</div>
      ) : filteredCategories.length === 0 ? (
        <div className="bg-gray-50 rounded-xl py-12 text-center text-gray-500 border border-dashed border-gray-200">
          <p className="text-sm font-medium">Tidak ada kategori yang ditemukan.</p>
          <p className="text-xs text-gray-400 mt-1">Coba sesuaikan kata kunci pencarian Anda atau tambahkan kategori baru.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCategories.map((cat) => {
            const isEditing = editingId === cat.id;

            return (
              <div 
                key={cat.id} 
                className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl shadow-2xs hover:border-emerald-100 transition duration-150"
              >
                <div className="flex-1 mr-3">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="w-full bg-white border border-emerald-300 rounded-md py-1 px-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                      autoFocus
                    />
                  ) : (
                    <div className="space-y-0.5">
                      <span className="font-semibold text-gray-800 text-sm">{cat.nama_kategori}</span>
                      <div className="text-[10px] text-gray-400 font-mono">ID: {cat.id}</div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => handleUpdate(cat.id)}
                        className="p-1.5 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 rounded-lg transition"
                        title="Simpan"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1.5 bg-gray-100 text-gray-600 hover:bg-gray-200 lg:rounded-lg transition"
                        title="Batal"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setEditingId(cat.id);
                          setEditingName(cat.nama_kategori);
                          setError(null);
                        }}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id, cat.nama_kategori)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
