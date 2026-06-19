import React, { useEffect, useState } from 'react';
import { apiService } from '../services/apiService';
import { BarangMasuk, Barang } from '../types';
import { 
  TrendingUp, 
  Plus, 
  Pencil, 
  Trash2, 
  X, 
  Search, 
  AlertCircle, 
  Check, 
  Calendar,
  Layers,
  FileText
} from 'lucide-react';

interface BarangMasukPageProps {
  onUpdateTrigger: () => void;
}

export function BarangMasukPage({ onUpdateTrigger }: BarangMasukPageProps) {
  const [logs, setLogs] = useState<BarangMasuk[]>([]);
  const [items, setItems] = useState<Barang[]>([]);
  const [loading, setLoading] = useState(true);

  // Messages
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');

  // Form togglers & payloads
  const [showForm, setShowForm] = useState(false);
  const [editingLog, setEditingLog] = useState<BarangMasuk | null>(null);

  const [barangId, setBarangId] = useState('');
  const [tanggalMasuk, setTanggalMasuk] = useState('');
  const [jumlahMasuk, setJumlahMasuk] = useState('1');
  const [keterangan, setKeterangan] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [allLogs, allItems] = await Promise.all([
        apiService.getBarangMasukList(),
        apiService.getBarangList()
      ]);
      setLogs(allLogs);
      setItems(allItems);
      setErrorMsg(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Gagal memuat log data barang masuk perkebunan.');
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
    setTanggalMasuk(today);
    setJumlahMasuk('10');
    setKeterangan('');
    setShowForm(true);
  };

  const openEditForm = (log: BarangMasuk) => {
    setEditingLog(log);
    setErrorMsg(null);
    setBarangId(log.barang_id.toString());
    
    // format date as YYYY-MM-DD
    const dateFormatted = log.tanggal_masuk ? log.tanggal_masuk.substring(0, 10) : '';
    setTanggalMasuk(dateFormatted);
    setJumlahMasuk(log.jumlah_masuk.toString());
    setKeterangan(log.keterangan || '');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!barangId) return setErrorMsg('Silakan pilih salah satu komoditas barang.');
    if (!tanggalMasuk) return setErrorMsg('Tanggal masuk wajib dicantumkan.');
    const qty = parseInt(jumlahMasuk, 10);
    if (!qty || qty <= 0) return setErrorMsg('Jumlah pasokan masuk wajib bernilai positif (> 0).');

    try {
      if (editingLog) {
        // Update (Only allows editing dates, remarks, qty - item is tied)
        await apiService.updateBarangMasuk(editingLog.id, {
          tanggal_masuk: tanggalMasuk,
          jumlah_masuk: qty,
          keterangan: keterangan.trim()
        });
        showToast('Transaksi masuk berhasil diupdate, stok disesuaikan otomatis!');
      } else {
        // Create
        await apiService.createBarangMasuk({
          barang_id: parseInt(barangId, 10),
          tanggal_masuk: tanggalMasuk,
          jumlah_masuk: qty,
          keterangan: keterangan.trim()
        });
        showToast('Stok baru berhasil terekam masuk!');
      }
      setShowForm(false);
      loadData();
      onUpdateTrigger(); // update dashboard statistics
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menyimpan transaksi pasokan masuk.');
    }
  };

  const handleDelete = async (log: BarangMasuk) => {
    if (!window.confirm(`Batalkan transaksi masuk ini? \nStok barang "${log.nama_barang}" akan dikurangi sebanyak ${log.jumlah_masuk} ${log.satuan}!`)) {
      return;
    }

    try {
      await apiService.deleteBarangMasuk(log.id);
      showToast('Transaksi dibatalkan & stok dikembalikan.');
      loadData();
      onUpdateTrigger();
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menghapus transaksi.');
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
          <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Pemasukan Barang (Barang Masuk)</h2>
            <p className="text-xs text-gray-500 mt-0.5">Catat masuknya pupuk, bibit, pestisida, atau APD baru dari supplier luar.</p>
          </div>
        </div>

        <button
          onClick={openAddForm}
          disabled={items.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition shadow-xs disabled:opacity-55 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Pasok Barang Masuk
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
                {editingLog ? 'Edit Transaksi Masuk' : 'Pencatatan Barang Masuk'}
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
                      <option key={b.id} value={b.id}>
                        [{b.kode_barang}] {b.nama_barang} (Stok: {b.stok} {b.satuan})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Date & Quantity */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Tanggal Masuk <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={tanggalMasuk}
                    onChange={(e) => setTanggalMasuk(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Jumlah Masuk <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={jumlahMasuk}
                    onChange={(e) => setJumlahMasuk(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-semibold"
                  />
                </div>
              </div>

              {/* Remarks explanation */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                  Keterangan Lain / Catatan
                </label>
                <textarea
                  rows={3}
                  placeholder="Contoh: Kiriman Supplier PT Pupuk Indonesia, PO #89162"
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
                  Rekam Transaksi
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
          Daftar Log Transaksi
        </span>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500 text-sm animate-pulse">Menghubungkan ke basis data perkebunan...</div>
      ) : filteredLogs.length === 0 ? (
        <div className="bg-gray-50 rounded-xl py-14 text-center text-gray-400 border border-dashed border-gray-200">
          <p className="text-sm font-medium">Log pemasukan barang kosong.</p>
          <p className="text-xs text-gray-400 mt-1">Coba daftarkan pasokan barang masuk yang baru di atas.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs text-gray-400 uppercase font-semibold">
                <th className="p-4">Tanggal Masuk</th>
                <th className="p-4">Kode barang</th>
                <th className="p-4">Kebutuhan Barang</th>
                <th className="p-4 text-center">Jumlah Pasok</th>
                <th className="p-4">Keterangan</th>
                <th className="p-4 text-center">Aksi / Koreksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-blue-50/10 transition-colors">
                  
                  {/* Date */}
                  <td className="p-4 font-medium text-gray-900 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                      <span>
                        {new Date(log.tanggal_masuk).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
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

                  {/* Incoming Qty with visual strength */}
                  <td className="p-4 text-center">
                    <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-800 font-bold px-2.5 py-0.5 rounded-full font-mono">
                      +{log.jumlah_masuk}
                      <span className="text-[10px] font-normal text-blue-500 font-sans">{log.satuan}</span>
                    </span>
                  </td>

                  {/* Remaks */}
                  <td className="p-4 text-xs text-gray-500 max-w-xs truncate" title={log.keterangan}>
                    {log.keterangan ? (
                      <div className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                        <span>{log.keterangan}</span>
                      </div>
                    ) : (
                      <span className="text-gray-300 italic">Tanpa catatan</span>
                    )}
                  </td>

                  {/* Actions */}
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
                        title="Batal masuk"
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
