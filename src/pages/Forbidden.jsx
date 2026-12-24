import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.png';

const ROLE_HOME_PATHS = {
  Admin: '/admin',
  'Tata Usaha': '/tu',
  KPS: '/kps',
  Laboran: '/laboran/sarpras',
  Sekjur: '/sekjur',
  Kajur: '/kajur',
  Dosen: '/dosen',
};

const Forbidden = ({ requiredRole = null }) => {
  const { user, logout } = useAuth();
  const homePath = (user?.role && ROLE_HOME_PATHS[user.role]) || '/';

  return (
    <div className="min-h-screen bg-ice flex flex-col font-sans text-ink selection:bg-amber selection:text-amber-ink">
      {/* Simple Top Header */}
      <header className="bg-navy text-white border-b border-white/10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img
              src={logo}
              alt="SIAP-PBM Logo"
              className="w-10 h-10 rounded-xl object-contain"
            />
            <div>
              <h1 className="text-[18px] font-bold tracking-tight leading-tight text-white">
                SIAP–PBM
              </h1>
              <p className="text-[12px] text-white/70">Politeknik Negeri Batam</p>
            </div>
          </Link>
        </div>
      </header>

      {/* Main 403 Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[520px] bg-white border border-line rounded-[20px] p-8 sm:p-10 text-center shadow-sm">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-[#FEE4E2] text-danger flex items-center justify-center mb-5">
            <ShieldAlert size={32} strokeWidth={2.2} />
          </div>

          <span className="inline-flex px-3.5 py-1 rounded-full bg-[#FEE4E2] text-danger text-xs font-extrabold tracking-wider uppercase">
            Error 403
          </span>

          <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
            Akses Ditolak
          </h2>

          <p className="mt-3 text-sm sm:text-base text-slate leading-relaxed">
            Maaf, peran akun Anda (
            <span className="font-semibold text-ink">
              {user?.role || 'Pengguna'}
            </span>
            ) tidak memiliki izin untuk mengakses halaman ini
            {requiredRole ? (
              <>
                {' '}
                (khusus{' '}
                <span className="font-semibold text-ink">{requiredRole}</span>).
              </>
            ) : (
              '.'
            )}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to={homePath}
              className="w-full sm:w-auto h-[46px] px-6 rounded-[10px] bg-royal-blue hover:bg-[#153eb5] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowLeft size={16} />
              <span>Kembali ke Beranda Saya</span>
            </Link>

            <Link
              to="/login"
              onClick={logout}
              className="w-full sm:w-auto h-[46px] px-6 rounded-[10px] border border-line bg-white hover:bg-slate/5 text-ink font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <LogIn size={16} />
              <span>Ganti Akun</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Forbidden;
