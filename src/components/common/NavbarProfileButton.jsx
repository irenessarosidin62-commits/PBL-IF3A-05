import React from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Modern glassmorphic profile pill trigger for actor navbars (keyboard focus only, no blue click ring).
 */
const NavbarProfileButton = ({
  initials = 'US',
  isOpen = false,
  onClick,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`no-btn-lift group flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full border transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
        isOpen
          ? 'bg-white/20 border-white/35 shadow-[0_6px_18px_rgba(0,0,0,0.22)]'
          : 'bg-white/[0.08] border-white/15 hover:bg-white/[0.17] hover:border-white/30 hover:shadow-[0_6px_16px_rgba(0,0,0,0.18)]'
      } ${className}`}
      aria-expanded={isOpen}
      aria-haspopup="true"
      title="Menu Profil"
    >
      <div className="w-7 h-7 rounded-full bg-amber text-amber-ink font-bold text-xs flex items-center justify-center shadow-2xs transition-transform duration-200 group-hover:scale-105">
        {initials}
      </div>
      <span className="text-[13.5px] sm:text-[14px] font-semibold text-white">
        Profil Saya
      </span>
      <ChevronDown
        size={14}
        className={`text-white/75 transition-transform duration-200 ${
          isOpen ? 'rotate-180 text-white' : 'group-hover:text-white'
        }`}
      />
    </button>
  );
};

export default NavbarProfileButton;
