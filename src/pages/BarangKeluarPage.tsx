import React, { useEffect, useState } from 'react';
import { apiService } from '../services/apiService';
import { BarangKeluar, Barang } from '../types';
import { 
  TrendingDown, 
  Plus, 
  Pencil, 
  Trash2, 
  X, 
  Search, 
  AlertCircle, 
  Check, 
  Calendar,
  FileText
} from 'lucide-react';

interface BarangKeluarPageProps {
  onUpdateTrigger: () => void;
}

export function BarangKeluarPage({ onUpdateTrigger }: BarangKeluarPageProps) {
  const [logs, setLogs] = useState<BarangKeluar[]>([]);
  const [items, setItems] = useState<Barang[]>([]);
  const [loading, setLoading] = useState(true);

  // Messages
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');

  // Form togglers & payloads
  const [showForm, setShowForm] = useState(false);
  const [editingLog, setEditingLog] = useState<BarangKeluar | null>(null);

  const [barangId, setBarangId] = useState('');
  const [tanggalKeluar, setTanggalKeluar] = useState('');
  const [jumlahKeluar, setJumlahKeluar] = useState('1');
  const [keterangan, setKeterangan] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [allLogs, allItems] = await Promise.all([
        apiService.getBarangKeluarList(),
        apiService.getBarangList()
      ]);
      setLogs(allLogs);
      setItems(allItems);
      setErrorMsg(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Gagal memuat log data barang keluar.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddForm = () => {
    setEditingLog(null);
    setErrorMsg(null);
    setBarangId(items.length > 0 ? items[0].id.toString() : '');
    // Today as default date
    const today = new Date().toISOString().split('T')[0];
    setTanggalKeluar(today);
    setJumlahKeluar('5');
    setKeterangan('');
    setShowForm(true);
  };

  const openEditForm = (log: BarangKeluar) => {
    setEditingLog(log);
    setErrorMsg(null);
    setBarangId(log.barang_id.toString());
    
    // format date as YYYY-MM-DD
    const dateFormatted = log.tanggal_keluar ? log.tanggal_keluar.substring(0, 10) : '';
    setTanggalKeluar(dateFormatted);
    setJumlahKeluar(log.jumlah_keluar.toString());
    setKeterangan(log.keterangan || '');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!barangId) return setErrorMsg('Silakan pilih salah satu komoditas barang.');
    if (!tanggalKeluar) return setErrorMsg('Tanggal keluar wajib ditentukan.');
    const qty = parseInt(jumlahKeluar, 10);
    if (!qty || qty <= 0) return setErrorMsg('Jumlah pengeluaran murni wajib positif (> 0).');

    // Frontend validation of stock beforehand
    if (!editingLog) {
      const selectedItem = items.find(x => x.id === parseInt(barangId, 10));
      if (selectedItem && selectedItem.stok < qty) {
        return setErrorMsg(`Stok barang '${selectedItem.nama_barang}' tidak mencukupi untuk dikeluarkan. Stok saat ini: ${selectedItem.stok} ${selectedItem.satuan}.`);
      }
    } else {
      const selectedItem = items.find(x => x.id === parseInt(barangId, 10));
      if (selectedItem) {
        // Stock before editing is current_stock + old_qty
        const originalStock = selectedItem.stok + editingLog.jumlah_keluar;
        if (originalStock < qty) {
          return setErrorMsg(`Perubahan ditolak. Kebutuhan stok (${qty}) melebihi stok yang tersedia (${originalStock}).`);
        }
      }
    }

    try {
      if (editingLog) {
        // Update (Only allows editing dates, remarks, qty - item is tied)
        await apiService.updateBarangKeluar(editingLog.id, {
          tanggal_keluar: tanggalKeluar,
          jumlah_keluar: qty,
          keterangan: keterangan.trim()
        });
        showToast('Transaksi keluar berhasil diperbarui, stok disesuaikan otomatis!');
      } else {
        // Create
        await apiService.createBarangKeluar({
          barang_id: parseInt(barangId, 10),
          tanggal_keluar: tanggalKeluar,
          jumlah_keluar: qty,
          keterangan: keterangan.trim()
        });
        showToast('Transaksi pengeluaran baru berhasil direkam!');
      }
      setShowForm(false);
      loadData();
      onUpdateTrigger(); // update dashboard statistics
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menyimpan transaksi pengeluaran.');
    }
  };

  const handleDelete = async (log: BarangKeluar) => {
    if (!window.confirm(`Batalkan transaksi keluar ini? \nStok barang "${log.nama_barang}" akan dikembalikan sebanyak ${log.jumlah_keluar} ${log.satuan}!`)) {
      return;
    }

    try {
      await apiService.deleteBarangKeluar(log.id);
      showToast('Transaksi dibatalkan & stok dikembalikan.');
      loadData();
      onUpdateTrigger();
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menghapus log transaksi.');
    }
  };

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const filteredLogs = logs.filter((log) => {
    return (
      log.nama_barang?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.kode_barang?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.keterangan?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-6">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-orange-50 text-orange-700 rounded-xl">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Pengeluaran Barang (Barang Keluar)</h2>
            <p className="text-xs text-gray-500 mt-0.5">Catat pengeluaran barang dari gudang untuk didistribusikan ke blok perkebunan atau divisi kerja.</p>
          </div>
        </div>

        <button
          onClick={openAddForm}
          disabled={items.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition shadow-xs disabled:opacity-55 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Rilis Barang Keluar
        </button>
      </div>

      {/* Messages */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-lg flex items-center gap-2">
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

      {/* Form Dialog expander */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 p-6 animate-scale-up space-y-4">
            
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900 text-lg">
                {editingLog ? 'Edit Transaksi Keluar' : 'Pencatatan Barang Keluar'}
              </h3>
              <button 
                onClick={() => setShowForm(false)} 
                className="p-1.5 hover:bg-gray-100 text-gray-400 hover:text-gray-600 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              
              {/* Item selection */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                  Pilih Komoditas Barang <span className="text-red-500">*</span>
                </label>
                {editingLog ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5 font-medium text-gray-800">
                    <span className="font-mono text-xs font-bold bg-gray-200 px-1.5 py-0.5 rounded mr-2 text-gray-600">
                      {editingLog.kode_barang}
                    </span>
                    {editingLog.nama_barang}
                  </div>
                ) : (
                  <select
                    required
                    value={barangId}
                    onChange={(e) => setBarangId(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  >
                    {items.map((b) => (
                      <option key={b.id} value={b.id} disabled={b.stok <= 0}>
                        [{b.kode_barang}] {b.nama_barang} (Tersedia: {b.stok} {b.satuan}) {b.stok <= 0 ? '-- HABIS --' : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Date & Quantity */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Tanggal Keluar <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={tanggalKeluar}
                    onChange={(e) => setTanggalKeluar(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Jumlah Keluar <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={jumlahKeluar}
                    onChange={(e) => setJumlahKeluar(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-semibold"
                  />
                </div>
              </div>

              {/* Remarks explanation */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                  Keterangan Tujuan / Pemakai
                </label>
                <textarea
                  rows={3}
                  placeholder="Contoh: Pemupukan kelapa sawit Blok B Divisi III, diserahkan kepada mandor kebun Bpk Ahmad"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              {/* Buttons */}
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
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition shadow-xs"
                >
                  Rilis Transaksi
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Database Filters Bar */}
      <div className="flex items-center justify-between gap-4 bg-gray-50 p-4 rounded-xl">
        <div className="relative w-full max-w-sm">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, kode barang, atau catatan..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        
        <span className="text-xs text-gray-400 font-medium shrink-0 hidden sm:inline">
          Daftar Log Transaksi Keluar
        </span>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500 text-sm animate-pulse">Menghubungkan ke basis data perkebunan...</div>
      ) : filteredLogs.length === 0 ? (
        <div className="bg-gray-50 rounded-xl py-14 text-center text-gray-400 border border-dashed border-gray-200">
          <p className="text-sm font-medium">Log pengeluaran barang kosong.</p>
          <p className="text-xs text-gray-400 mt-1">Coba rilis pengeluaran barang baru di atas.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs text-gray-400 uppercase font-semibold">
                <th className="p-4">Tanggal Keluar</th>
                <th className="p-4">Kode barang</th>
                <th className="p-4">Kebutuhan Barang</th>
                <th className="p-4 text-center">Jumlah Keluar</th>
                <th className="p-4">Keterangan</th>
                <th className="p-4 text-center">Aksi / Koreksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-orange-50/10 transition-colors">
                  
                  {/* Date */}
                  <td className="p-4 font-medium text-gray-900 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                      <span>
                        {new Date(log.tanggal_keluar).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </td>

                  {/* Code */}
                  <td className="p-4 font-mono text-xs font-bold text-gray-600">
                    {log.kode_barang}
                  </td>

                  {/* Item Description */}
                  <td className="p-4 font-semibold text-gray-900">
                    {log.nama_barang}
                  </td>

                  {/* Outgoing Qty */}
                  <td className="p-4 text-center">
                    <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-800 font-bold px-2.5 py-0.5 rounded-full font-mono">
                      -{log.jumlah_keluar}
                      <span className="text-[10px] font-normal text-orange-500 font-sans">{log.satuan}</span>
                    </span>
                  </td>

                  {/* Remarks */}
                  <td className="p-4 text-xs text-gray-400 max-w-xs truncate" title={log.keterangan}>
                    {log.keterangan ? (
                      <div className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                        <span>{log.keterangan}</span>
                      </div>
                    ) : (
                      <span className="text-gray-300 italic">Tanpa catatan</span>
                    )}
                  </td>

                  {/* Controls */}
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => openEditForm(log)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Edit transaksi"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(log)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Batal keluar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
