import React, { useState } from 'react';
import { Dashboard } from './pages/Dashboard';
import { KategoriPage } from './pages/KategoriPage';
import { BarangPage } from './pages/BarangPage';
import { BarangMasukPage } from './pages/BarangMasukPage';
import { BarangKeluarPage } from './pages/BarangKeluarPage';
import { LoginPage } from './pages/LoginPage';
import MahasiswaPage from './pages/MahasiswaPage';
import PeminjamanPage from './pages/PeminjamanPage';

import {
  Sprout,
  LayoutDashboard,
  Layers,
  Package,
  TrendingUp,
  TrendingDown,
  Menu,
  X,
  Calendar,
  User,
  FileCode,
  Sparkles,
  LogOut
} from 'lucide-react';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('sawit_is_logged_in') === 'true';
  });
  const [adminName, setAdminName] = useState<string>(() => {
    return localStorage.getItem('sawit_admin_name') || 'Admin Gubun';
  });
  const [role, setRole] = useState(
  localStorage.getItem("sawit_role") || "admin"
);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [dashboardReloadTrigger, setDashboardReloadTrigger] = useState<number>(0);

  // Helper to force-reload statistics when changes happen in child sheets
  const triggerReloadStats = () => {
    setDashboardReloadTrigger(prev => prev + 1);
  };

  const adminNavItems = [
  { id: 'dashboard', label: 'Dashboard Statistik', icon: LayoutDashboard },
  { id: 'kategori', label: 'Manajemen Kategori', icon: Layers },
  { id: 'barang', label: 'Inventaris Barang', icon: Package },
  { id: 'masuk', label: 'Barang Masuk (Pasok)', icon: TrendingUp },
  { id: 'keluar', label: 'Barang Keluar (Rilis)', icon: TrendingDown },
  { id: 'mahasiswa', label: 'Data Mahasiswa', icon: User },

];

const mahasiswaNavItems = [
  { id: 'peminjaman', label: 'Ajukan Peminjaman', icon: FileCode },
];

const navItems =
  role === 'admin'
    ? adminNavItems
    : mahasiswaNavItems;
  

  const handleNavigate = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleLoginSuccess = (username: string) => {
  setIsLoggedIn(true);

  const savedRole =
    localStorage.getItem('sawit_role') || 'mahasiswa';

  setRole(savedRole);
   if (savedRole === "mahasiswa") {
    setActiveTab("peminjaman");
  }


  const formalName =
    username.charAt(0).toUpperCase() + username.slice(1);

  setAdminName(formalName);

  localStorage.setItem('sawit_is_logged_in', 'true');
  localStorage.setItem('sawit_admin_name', formalName);
};

  const handleLogout = () => {
    if (window.confirm('Apakah Anda yakin ingin keluar dari sistem logistik?')) {
      setIsLoggedIn(false);
      localStorage.removeItem('sawit_is_logged_in');
      localStorage.removeItem('sawit_admin_name');
    }
  };

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onNavigate={handleNavigate} reloadTrigger={dashboardReloadTrigger} />;
      case 'kategori':
        return <KategoriPage onUpdateTrigger={triggerReloadStats} />;
      case 'barang':
        return <BarangPage onUpdateTrigger={triggerReloadStats} />;
      case 'masuk':
        return <BarangMasukPage onUpdateTrigger={triggerReloadStats} />;
      case 'keluar':
        return <BarangKeluarPage onUpdateTrigger={triggerReloadStats} />;
        case 'mahasiswa':
  return <MahasiswaPage />;

case 'peminjaman':
  return <PeminjamanPage />;
      default:
        return <Dashboard onNavigate={handleNavigate} reloadTrigger={dashboardReloadTrigger} />;
    }
  };

  if (!isLoggedIn) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }
    

  return (
    <div className="min-h-screen bg-slate-50 flex text-gray-800 font-sans">
      
      {/* 1. SIDEBAR (Desktop Side Bar - Sticky & Stable) */}
      <aside className="hidden lg:flex flex-col w-72 bg-emerald-900 text-white shrink-0 shadow-xl border-r border-emerald-850">
        
        {/* Brand Header */}
        <div className="p-6 border-b border-emerald-800/60 flex items-center gap-3">
          <div className="p-2 bg-emerald-600 rounded-xl shadow-inner shadow-emerald-500/20 text-emerald-100">
            <Sprout className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-sm leading-snug tracking-wide uppercase text-white/95">Sawit & Karet Raya</h1>
            <p className="text-[10px] text-emerald-300 tracking-wider uppercase font-semibold">Sistem Logistik Kebun</p>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 p-4 space-y-1.5 mt-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition duration-150 relative ${
                  isActive 
                    ? 'bg-emerald-800 text-white shadow-xs' 
                    : 'text-emerald-100/70 hover:text-white hover:bg-emerald-800/35'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-300' : 'text-emerald-300/65'}`} />
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-emerald-300" />
                )}
              </button>
            );
          })}

          {/* Logout Action */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-200 hover:text-white hover:bg-red-800/40 transition duration-150 mt-6"
          >
            <LogOut className="w-5 h-5 text-red-300" />
            <span>Keluar Aplikasi</span>
          </button>
        </nav>

        {/* Footer Credit Tag / Student Presenter */}
        <div className="p-5 border-t border-emerald-850/80 bg-emerald-950/40 space-y-2">
          <div className="flex items-center gap-2 text-xs text-emerald-300/85">
            <FileCode className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold">Final Project SQL II</span>
          </div>
          <p className="text-[10px] text-emerald-100/50 leading-relaxed font-mono">
            Universitas Kebun &bull; Pemrograman Basis Data II
          </p>
        </div>

      </aside>

      {/* 2. MAIN PANEL LAYOUT (Navbar + Dynamic Content) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        
        {/* Navbar */}
        <header className="bg-white border-b border-gray-100 sticky top-0 z-40 px-4 sm:px-6 py-4 flex items-center justify-between shadow-sm">
          
          {/* Leftside: Toggle mobile & Title */}
          <div className="flex items-center gap-3">
            {/* Hamburger for mobile */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-gray-500 hover:text-emerald-800 hover:bg-gray-100 rounded-lg transition"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Title / Tab Name */}
            <div className="hidden sm:block">
              <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                Aplikasi Inventarisasi Perkebunan
              </span>
              <h2 className="text-lg font-bold text-gray-900 mt-1 font-sans">
                {navItems.find(x => x.id === activeTab)?.label || 'Dashboard'}
              </h2>
            </div>
            {/* Mobile Header Title */}
            <div className="sm:hidden flex items-center gap-2">
              <Sprout className="w-5 h-5 text-emerald-600" />
              <span className="font-bold text-gray-900 text-sm">Logistik Kebun</span>
            </div>
          </div>

          {/* Rightside: Date info & Student Profile Badge */}
          <div className="flex items-center gap-4">
            
            {/* Calendar widget */}
            <div className="hidden md:flex items-center gap-2 text-xs text-gray-500 font-medium bg-gray-50 px-3.5 py-1.5 rounded-xl border border-gray-100">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
            </div>

            {/* Profile badge */}
            <div className="flex items-center gap-2.5">
              <div className="text-right hidden xl:block">
                <div className="text-xs font-bold text-gray-900">{adminName}</div>
                <div className="text-[10px] text-gray-400 font-mono">Presentasi Final Lab</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
            </div>

          </div>

        </header>

        {/* Dynamic content canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderActiveComponent()}
        </main>

      </div>

      {/* 3. MOBILE SYSTEM DRAWER OVERLAY (Responsive Slide-In Drawer) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop modal clickaway */}
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <aside className="relative flex flex-col w-80 bg-emerald-900 text-white h-full z-50 p-6 shadow-2xl animate-slide-right">
            
            {/* Drawer Close line */}
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-emerald-800/50">
              <div className="flex items-center gap-2">
                <Sprout className="w-6 h-6 text-emerald-300" />
                <span className="font-bold tracking-wide">Sawit & Karet Raya</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-emerald-200 hover:text-white hover:bg-emerald-800/50 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nav items */}
            <nav className="flex-1 space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                      isActive 
                        ? 'bg-emerald-800 text-white' 
                        : 'text-emerald-100/60 hover:text-white hover:bg-emerald-800/40'
                    }`}
                  >
                    <Icon className="w-5 h-5 text-emerald-300" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {/* Logout inside mobile drawer */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-red-200 hover:text-white hover:bg-red-800/30 transition mt-4"
              >
                <LogOut className="w-5 h-5 text-red-300" />
                <span>Keluar Aplikasi</span>
              </button>
            </nav>

            {/* Bottom info */}
            <div className="border-t border-emerald-800/60 pt-4 mt-auto">
              <div className="text-[10px] text-emerald-200/50 uppercase tracking-wider font-semibold font-mono">
                Project SQL II Kelompok B
              </div>
            </div>

          </aside>
        </div>
      )}

    </div>
  );
}
