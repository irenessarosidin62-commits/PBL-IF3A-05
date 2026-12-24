import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Users, ClipboardCheck, BarChart3, GraduationCap } from 'lucide-react';
import SidebarMenuList from '../common/SidebarMenuList';

const MENU_ITEMS = [
  {
    id: 'sdm',
    label: 'Kelola SDM Jurusan',
    icon: Users,
    path: '/sekjur/kelola-sdm-jurusan',
  },
  {
    id: 'rekap',
    label: 'Rekap Kompetensi',
    icon: ClipboardCheck,
    path: '/sekjur/rekap-kompetensi',
  },
  {
    id: 'beban',
    label: 'Distribusi Beban Pengajar',
    icon: BarChart3,
    path: '/sekjur/distribusi-beban-pengajar',
  },
  {
    id: 'wali',
    label: 'Pemetaan Dosen Wali',
    icon: GraduationCap,
    path: '/sekjur/pemetaan-dosen-wali',
  },
];

const SekjurSidebar = ({ isOpen = true, activeMenu, onSelectMenu }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleMenuClick = (item) => {
    if (onSelectMenu) {
      onSelectMenu(item.id);
    }
    if (item.path) {
      navigate(item.path);
    }
  };

  const getIsActive = (itemId) => {
    if (
      itemId === 'sdm' &&
      (location.pathname === '/sekjur' ||
        location.pathname.includes('/kelola-sdm'))
    ) {
      return true;
    }
    if (itemId === 'rekap' && location.pathname.includes('/rekap-kompetensi')) {
      return true;
    }
    if (
      itemId === 'beban' &&
      (location.pathname.includes('/distribusi-beban') ||
        location.pathname.includes('/distribusi-ibppr'))
    ) {
      return true;
    }
    if (itemId === 'wali' && location.pathname.includes('/pemetaan-dosen-wali')) {
      return true;
    }
    return false;
  };

  return (
    <>
      {/* Mobile Backdrop overlay */}
      <div
        className={`fixed inset-0 top-[72px] bg-black/45 z-20 md:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => onSelectMenu && onSelectMenu(activeMenu, true)}
        aria-hidden="true"
      />

      {/* Sidebar Container */}
      <aside
        className={`bg-[#0A2352] text-white shrink-0 border-r border-white/10 z-30 font-sans transition-[width,transform,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] select-none fixed md:sticky top-[72px] h-[calc(100vh-72px)] ${
          isOpen
            ? 'w-[244px] translate-x-0 opacity-100'
            : 'w-0 -translate-x-full md:translate-x-0 md:w-0 overflow-hidden opacity-0 pointer-events-none border-r-0'
        }`}
        aria-hidden={!isOpen}
      >
        <SidebarMenuList
          items={MENU_ITEMS}
          getIsActive={getIsActive}
          onItemClick={handleMenuClick}
          ariaLabel="Menu Utama Sekjur"
        />
      </aside>
    </>
  );
};

export default SekjurSidebar;
