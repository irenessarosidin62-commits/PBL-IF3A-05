import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import InformationSection from '../components/auth/InformationSection';
import LoginForm from '../components/auth/LoginForm';
import logo from '../assets/logo.png';

const Login = () => {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#0E2857] text-white">
      <header className="mx-auto flex w-full max-w-[1200px] items-center px-4 py-4 sm:px-8">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            aria-label="Kembali ke beranda"
            title="Kembali ke beranda"
            className="inline-flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[12px] border border-[#3B5485] bg-transparent text-white transition-colors hover:bg-white/10 focus:outline-none focus:ring-4 focus:ring-white/30"
          >
            <ChevronLeft size={20} strokeWidth={2.2} />
          </Link>
          <img src={logo} alt="SIAP-PBM" className="h-[50px] w-[50px] shrink-0 rounded-[12px] object-contain" />
          <div>
            <h1 className="text-[20px] font-bold leading-tight tracking-tight">SIAP - PBM</h1>
            <p className="text-[13px] leading-tight text-[#D1D9E8]">Politeknik Negeri Batam</p>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-1 items-center gap-8 px-4 py-4 sm:px-8 min-[960px]:grid-cols-[minmax(0,1fr)_480px] min-[960px]:gap-16">
        <section className="order-2 w-full min-[960px]:order-1">
          <InformationSection />
        </section>
        <section className="order-1 w-full min-[960px]:order-2">
          <LoginForm />
        </section>
      </main>
    </div>
  );
};

export default Login;
