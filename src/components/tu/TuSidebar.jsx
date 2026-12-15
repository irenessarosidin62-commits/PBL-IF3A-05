import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FileText, BarChart2 } from 'lucide-react';

const TuSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isFormActive = location.pathname === '/tu' || location.pathname.startsWith('/tu/buat') || location.pathname.startsWith('/tu/formulir');
  const isRecapActive = location.pathname.startsWith('/tu/rekap');

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 top-[74px] bg-navy-deep/60 z-30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar container: starts at top-0 behind fixed navbar (z-50) to prevent subpixel scroll gaps */}
      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 bg-navy z-40 flex flex-col px-4 pb-6 pt-[92px] border-r border-white/10 overflow-y-auto transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top: Menu Items */}
        <div>
          <div className="px-3 mb-2.5">
            <p className="text-[11px] font-bold text-white/60 tracking-wider">
              MENU UTAMA
            </p>
          </div>

          <nav className="space-y-1.5" aria-label="Menu Utama TU">
            <button
              type="button"
              onClick={() => {
                navigate('/tu');
                if (window.innerWidth < 1024) onClose();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-[10px] text-[14px] transition-all duration-200 ease-out active:scale-[0.98] cursor-pointer text-left ${
                isFormActive
                  ? 'bg-amber text-amber-ink font-bold shadow-xs'
                  : 'text-white/80 hover:bg-white/10 hover:text-white font-semibold'
              }`}
            >
              <FileText size={18} />
              <span>Formulir Kompetensi</span>
            </button>

            <button
              type="button"
              onClick={() => {
                navigate('/tu/rekap');
                if (window.innerWidth < 1024) onClose();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-[10px] text-[14px] transition-all duration-200 ease-out active:scale-[0.98] cursor-pointer text-left ${
                isRecapActive
                  ? 'bg-amber text-amber-ink font-bold shadow-xs'
                  : 'text-white/80 hover:bg-white/10 hover:text-white font-semibold'
              }`}
            >
              <BarChart2 size={18} />
              <span>Rekap Kompetensi</span>
            </button>
          </nav>
        </div>
      </aside>
    </>
  );
};

export default TuSidebar;
