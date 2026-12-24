import React from 'react';

/**
 * Modern minimalist animated hamburger toggle button for actor navbars.
 */
const SidebarToggleButton = ({
  isOpen = false,
  onClick,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative w-10 h-10 rounded-xl bg-white/[0.07] hover:bg-white/[0.16] border border-white/10 hover:border-white/25 text-white flex items-center justify-center shadow-2xs hover:shadow-[0_6px_16px_rgba(0,0,0,0.22)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${className}`}
      aria-label={isOpen ? 'Tutup menu sidebar' : 'Buka menu sidebar'}
      aria-expanded={isOpen}
      title={isOpen ? 'Sembunyikan Sidebar' : 'Tampilkan Sidebar'}
    >
      <div className="w-[18px] h-[14px] flex flex-col justify-between items-start">
        <span
          className={`h-[2px] rounded-full bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? 'w-[18px]' : 'w-[18px] group-hover:w-[14px]'
          }`}
        />
        <span
          className={`h-[2px] rounded-full bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? 'w-[13px] group-hover:w-[18px]' : 'w-[18px]'
          }`}
        />
        <span
          className={`h-[2px] rounded-full bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? 'w-[16px]' : 'w-[18px] group-hover:w-[12px]'
          }`}
        />
      </div>
    </button>
  );
};

export default SidebarToggleButton;
