import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Upload, CheckSquare, Search, UserCheck } from 'lucide-react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import logo from '../assets/logo.png';

gsap.registerPlugin(ScrollTrigger);

const FEATURE_CARDS = [
  {
    title: 'Impor Data Excel',
    description:
      'Unggah data dosen dan mata kuliah langsung dari file Excel yang sudah ada.',
    icon: Upload,
    iconBoxClass: 'bg-navy text-white',
  },
  {
    title: 'Rekap Kompetensi Dosen',
    description:
      'Penilaian kompetensi skala 0–8 per dosen, tersimpan rapi dan mudah dibandingkan.',
    icon: CheckSquare,
    iconBoxClass: 'bg-amber text-amber-ink',
  },
  {
    title: 'Analisis Gap Sumber Daya',
    description:
      'Temukan mata kuliah yang belum memiliki pengampu dengan kompetensi yang sesuai.',
    icon: Search,
    iconBoxClass: 'bg-amber text-amber-ink',
  },
  {
    title: 'Penentuan Koordinator',
    description:
      'Tetapkan koordinator dan pengampu mata kuliah berdasarkan hasil rekap kompetensi.',
    icon: UserCheck,
    iconBoxClass: 'bg-navy text-white',
  },
];

const SplitWords = ({ text, className = '' }) => {
  const words = text.split(' ');
  return words.map((word, index) => (
    <span
      key={`${word}-${index}`}
      className="inline-block overflow-hidden align-top mr-[0.25em] last:mr-0"
    >
      <span className={`gsap-word inline-block will-change-transform ${className}`}>
        {word}
      </span>
    </span>
  ));
};

const Landing = () => {
  const pageRef = useRef(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-gsap-title]').forEach((titleEl) => {
        const words = titleEl.querySelectorAll('.gsap-word');
        if (words.length === 0) return;

        gsap.fromTo(
          words,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: titleEl,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
    }, pageRef);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, []);

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-ice font-sans text-ink flex flex-col selection:bg-amber selection:text-amber-ink"
    >
      {/* Hero & Navigation Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-navy via-navy to-[#0D2E6B] text-white">
        {/* Subtle decorative background glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-royal-blue/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-amber/10 blur-3xl"
        />

        {/* Navbar */}
        <div className="relative z-10 border-b border-white/10">
          <header className="max-w-7xl mx-auto px-6 lg:px-12 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <img
                src={logo}
                alt="SIAP-PBM Logo"
                className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl object-contain shadow-sm"
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-none">
                  SIAP–PBM
                </h1>
                <p className="text-xs sm:text-sm font-medium text-line/80 mt-1">
                  Politeknik Negeri Batam
                </p>
              </div>
            </div>
            <Link
              to="/login"
              className="btn-modern inline-flex items-center justify-center bg-amber text-amber-ink font-bold px-6 py-2.5 rounded-lg text-sm sm:text-base shadow-sm hover:bg-[#ffb936] focus:outline-none focus:ring-2 focus:ring-amber focus:ring-offset-2 focus:ring-offset-navy"
            >
              Masuk
            </Link>
          </header>
        </div>

        {/* Hero Banner */}
        <section className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
          <div className="max-w-3xl">
            <h2
              data-gsap-title
              className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.15] text-white"
            >
              <SplitWords text="Perencanaan PBM Polibatam" />
            </h2>

            <p className="mt-5 text-base sm:text-lg lg:text-[19px] text-slate-200/90 font-normal leading-relaxed max-w-2xl">
              SIAP-PBM membantu mengelola kompetensi dosen, menganalisis gap sumber daya, dan menyusun distribusi beban mengajar, mulai dari data Excel hingga persetujuan, dalam satu sistem.
            </p>
          </div>
        </section>
      </div>

      {/* Main Content Area */}
      <main className="flex-1">
        {/* Fitur Utama Section */}
        <section id="fitur" className="bg-ice py-16 sm:py-24 px-6 lg:px-12">
          <div className="max-w-6xl mx-auto">
            {/* Section Header */}
            <div className="text-center max-w-4xl mx-auto">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-tint text-royal-blue text-xs sm:text-sm font-semibold border border-royal-blue/15">
                Fitur Utama
              </span>
              <h2
                data-gsap-title
                className="mt-4 text-2xl sm:text-4xl lg:text-[40px] font-bold text-ink tracking-tight leading-[1.2]"
              >
                <span className="block">
                  <SplitWords text="Semua kebutuhan perencanaan PBM," />
                </span>
                <span className="block mt-1">
                  <SplitWords text="dalam satu tempat" />
                </span>
              </h2>
              <p className="mt-4 text-slate text-sm sm:text-base max-w-2xl mx-auto">
                Dirancang mengikuti SOP PR.8.1 dan borang BO.8.1.1 yang berlaku di Polibatam.
              </p>
            </div>

            {/* Feature Cards Grid (Motion entrance & hover) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
              {FEATURE_CARDS.map((card, index) => {
                const IconComponent = card.icon;
                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{
                      y: -6,
                      scale: 1.015,
                      transition: { duration: 0.22, ease: 'easeOut' },
                    }}
                    whileTap={{ scale: 0.99 }}
                    className="group bg-white border border-line rounded-2xl p-6 sm:p-8 shadow-xs hover:shadow-xl hover:border-royal-blue/35 transition-colors duration-200 flex items-start gap-5 cursor-default"
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-2xs transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${card.iconBoxClass}`}
                    >
                      <IconComponent className="w-6 h-6 stroke-[2.2]" />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-ink mb-1.5 group-hover:text-royal-blue transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-slate text-sm sm:text-base leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section Support / About */}
        <section
          id="tentang"
          className="bg-white py-16 sm:py-20 px-6 lg:px-12 border-t border-line/60"
        >
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="bg-ice/50 border border-line/80 rounded-2xl p-6 sm:p-10 border-l-4 sm:border-l-[6px] border-l-amber"
            >
              <h2
                data-gsap-title
                className="text-xl sm:text-2xl lg:text-3xl font-bold text-ink tracking-tight leading-snug"
              >
                <SplitWords text="Mendukung Perencanaan PBM yang Lebih Terstruktur" />
              </h2>
              <p className="mt-4 text-slate text-sm sm:text-base lg:text-lg leading-relaxed max-w-4xl">
                SIAP-PBM dikembangkan untuk membantu program studi merencanakan proses belajar mengajar secara lebih sistematis, transparan, dan terdokumentasi.
              </p>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-navy-deep text-white pt-14 pb-8 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10 items-start">
            {/* Branding Column */}
            <div className="md:col-span-7">
              <div className="flex items-center gap-3.5">
                <div className="h-11 w-11 rounded-xl bg-navy border border-white/15 flex items-center justify-center p-1 shadow-sm shrink-0">
                  <img
                    src={logo}
                    alt="SIAP-PBM Logo"
                    className="h-full w-full rounded-lg object-contain"
                  />
                </div>
                <span className="text-xl font-bold tracking-tight text-white">
                  SIAP – PBM
                </span>
              </div>
              <p className="mt-4 text-slate-300 text-sm leading-relaxed max-w-md">
                Sistem Informasi Perencanaan PBM — dikembangkan untuk mendukung perencanaan proses belajar mengajar di Politeknik Negeri Batam.
              </p>
            </div>

            {/* Contact Column */}
            <div className="md:col-span-5">
              <h4 className="text-xs font-extrabold tracking-wider text-white uppercase mb-4">
                KONTAK
              </h4>
              <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
                <p>
                  <span className="font-semibold text-white">Alamat :</span>{' '}
                  Jl. Ahmad Yani Batam Kota. Kota Batam. Kepulauan Riau. Indonesia.
                </p>
                <p>
                  <span className="font-semibold text-white">Email :</span>{' '}
                  <a
                    href="mailto:siappbm@polibatam.ac.id"
                    className="hover:text-amber transition-colors underline decoration-white/30 underline-offset-4"
                  >
                    siappbm@polibatam.ac.id
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* Sub-footer Copyright */}
          <div className="pt-6 text-center sm:text-left text-xs text-slate-400">
            <p>
              © 2026 Jurusan Teknik Informatika - Politeknik Negeri Batam. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
