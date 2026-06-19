import React, { useState } from 'react';
import { Sprout, Lock, User, AlertCircle, Eye, EyeOff, Sparkles, CheckCircle2 } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (username: string) => void;
}

interface UserAccount {
  username: string;
  password?: string;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState(
  localStorage.getItem("sawit_role") || "admin"
);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Get users from localStorage helper
  const getRegisteredUsers = (): Record<string, string> => {
    try {
      const stored = localStorage.getItem('sawit_registered_users');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error reading registered users', e);
    }
    // Default admin fallback
    return { 'admin': 'admin' };
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    const users = getRegisteredUsers();
    const inputUser = username.trim().toLowerCase();

    setTimeout(() => {
    if (users[inputUser] && users[inputUser] === password) {

const savedRole =
    localStorage.getItem(`role_${inputUser}`) || 'mahasiswa';

  localStorage.setItem('sawit_role', savedRole);

  onLoginSuccess(username);

} else {
  setErrorMsg('Username atau Password salah. Coba periksa kembali atau daftarkan akun baru!');
  setIsLoading(false);
}
    }, 700);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const inputUser = username.trim().toLowerCase();
    
    if (inputUser.length < 3) {
      return setErrorMsg('Username minimal harus 3 karakter!');
    }
    if (password.length < 4) {
      return setErrorMsg('Password minimal harus 4 karakter!');
    }
    if (password !== confirmPassword) {
      return setErrorMsg('Konfirmasi password tidak cocok!');
    }

    setIsLoading(true);

    setTimeout(() => {
      const users = getRegisteredUsers();

      if (users[inputUser]) {
        setErrorMsg('Username sudah terdaftar! Silakan gunakan username lain.');
        setIsLoading(false);
        return;
      }

      // Save user
      users[inputUser] = password;

localStorage.setItem(
  `role_${inputUser}`,
  role
);

localStorage.setItem(
  'sawit_registered_users',
  JSON.stringify(users)
);

      setSuccessMsg('Registrasi Berhasil! Silakan masuk menggunakan akun baru Anda.');
      setIsLoading(false);
      setIsRegister(false); // Switch back to login form
      setConfirmPassword('');
      setPassword('');
    }, 800);
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setErrorMsg(null);
    setSuccessMsg(null);
    setUsername('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      
      {/* Ornamen Latar Belakang Daun/Alam Hijau */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-50 -mr-20 -mt-20"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-100 rounded-full blur-3xl opacity-55 -ml-20 -mb-20"></div>

      <div className="w-full max-w-md bg-white rounded-3xl border border-gray-150 shadow-2xl p-8 relative z-10 space-y-6">
        
        {/* Header Logo */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="p-3.5 bg-emerald-600 rounded-2xl text-emerald-50 shadow-lg shadow-emerald-600/20">
            <Sprout className="w-8 h-8 animate-bounce" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-950 tracking-tight font-sans">
              LOGISTIK SAWIT & KARET
            </h1>
            <p className="text-xs text-gray-400 font-medium tracking-wide uppercase mt-0.5">
              Sistem Inventaris Barang Perkebunan
            </p>
          </div>
        </div>

        {/* Notifications */}
        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-150 text-emerald-800 text-xs p-3.5 rounded-xl flex items-center gap-2 animate-slide-down">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-50 border border-red-150 text-red-800 text-xs p-3.5 rounded-xl flex items-center gap-2 animate-slide-down">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span className="font-medium">{errorMsg}</span>
          </div>
        )}

        {/* Form Input */}
        <form onSubmit={isRegister ? handleRegisterSubmit : handleLoginSubmit} className="space-y-4">
          
          <div className="text-center pb-2">
            <span className="text-sm font-bold text-emerald-850 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-wider">
              {isRegister ? 'Registrasi Akun Baru' : 'Masuk Aplikasi'}
            </span>
          </div>

          {/* Username Field */}
          {/* Login Sebagai */}
<div className="space-y-1.5">
  <label className="text-xs font-bold text-gray-750 uppercase tracking-wider block">
    Login Sebagai
  </label>

  <select
    value={role}
    onChange={(e) => setRole(e.target.value)}
    className="w-full bg-slate-50 border border-gray-200 rounded-xl py-3 px-4 text-sm"
  >
    <option value="admin">Admin</option>
    <option value="mahasiswa">Mahasiswa</option>
  </select>
</div>

{/* Username */}
<div className="space-y-1.5">
  <label className="text-xs font-bold text-gray-750 uppercase tracking-wider block">
    Username / Nama Pengguna
  </label>

  <div className="relative">
    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 pointer-events-none">
      <User className="w-4 h-4" />
    </span>

    <input
      type="text"
      required
      value={username}
      onChange={(e) => setUsername(e.target.value)}
      placeholder="Masukkan username"
      className="w-full bg-slate-50 border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
    />
  </div>
</div>

{/* Password */}
<div className="space-y-1.5">
  <label className="text-xs font-bold text-gray-750 uppercase tracking-wider block">
    Password
  </label>

  <div className="relative">
    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 pointer-events-none">
      <Lock className="w-4 h-4" />
    </span>

    <input
      type={showPassword ? 'text' : 'password'}
      required
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      placeholder={isRegister ? 'Min. 4 karakter' : '••••••••'}
      className="w-full bg-slate-50 border border-gray-200 rounded-xl py-3 pl-10 pr-10 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
    />

    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400"
    >
      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </button>
  </div>
</div>

          {/* Confirm Password Field (Only for registration) */}
          {isRegister && (
            <div className="space-y-1.5 animate-slide-down">
              <label className="text-xs font-bold text-gray-750 uppercase tracking-wider block">
                Konfirmasi Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang password"
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl py-3 pl-10 pr-10 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition text-gray-800"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl tracking-wide transition duration-150 shadow-md shadow-emerald-600/10 hover:shadow-emerald-700/20 disabled:opacity-70 flex justify-center items-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{isRegister ? 'Mendaftarkan Akun...' : 'Memvalidasi Akses...'}</span>
              </>
            ) : (
              <span>{isRegister ? 'Daftar Sekarang' : 'Masuk Ke Sistem'}</span>
            )}
          </button>

          {/* Register / Login Toggle Switch Menu */}
          <div className="text-center pt-2 border-t border-gray-100 mt-2">
            {isRegister ? (
              <p className="text-xs text-gray-500">
                Sudah memiliki akun?{' '}
                <button
                  type="button"
                  onClick={toggleMode}
                  className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline inline-flex items-center gap-1 cursor-pointer focus:outline-hidden"
                >
                  Yuk Login
                </button>
              </p>
            ) : (
              <p className="text-xs text-gray-500">
                Belum punya akun?{' '}
                <button
                  type="button"
                  onClick={toggleMode}
                  className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline inline-flex items-center gap-1 cursor-pointer focus:outline-hidden"
                >
                  Daftar (Register) Disini
                </button>
              </p>
            )}
          </div>

        </form>

      </div>

      {/* Footer Info Jurusan/Ujian */}
      <div className="mt-8 text-center text-xs text-gray-400 font-sans tracking-wide">
        &copy; 2026 Ujian Final Basis Data SQL II - Universitas Perkebunan Raya
      </div>

    </div>
  );
}
