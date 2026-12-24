import React from 'react';

/**
 * Daftar menu sidebar standar (mengacu pada style SekjurSidebar).
 * Memastikan semua sidebar (Sekjur, Kajur, TU, Laboran) seragam warna, font, ikon, dan jaraknya.
 */
const SidebarMenuList = ({ items, getIsActive, onItemClick, ariaLabel }) => {
  return (
    <div className="w-[244px] h-full flex flex-col justify-between overflow-y-auto">
      <div className="p-4">
        <div className="px-3 mb-2.5">
          <p className="text-[11px] font-semibold text-white/55 tracking-wider">
            MENU UTAMA
          </p>
        </div>

        <nav className="space-y-1.5" aria-label={ariaLabel}>
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = getIsActive(item.id);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onItemClick(item)}
                className={`no-btn-lift w-full flex items-center gap-3 px-3.5 py-3 rounded-[10px] text-[14px] tracking-normal transition-all duration-200 text-left cursor-pointer ${
                  isActive
                    ? 'bg-[#FFB020] text-[#0A2352] shadow-xs font-bold'
                    : 'text-white/75 hover:text-white hover:bg-white/10 font-normal'
                }`}
              >
                <Icon
                  size={18}
                  className={`shrink-0 ${
                    isActive ? 'text-[#0A2352]' : 'text-white/75'
                  }`}
                  strokeWidth={isActive ? 2.1 : 1.7}
                />
                <span className="leading-snug">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default SidebarMenuList;
