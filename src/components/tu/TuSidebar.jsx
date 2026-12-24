import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ClipboardList, BarChart3 } from 'lucide-react';
import SidebarMenuList from '../common/SidebarMenuList';

const MENU_ITEMS = [
  {
    id: 'formulir',
    label: 'Formulir Kompetensi',
    icon: ClipboardList,
    path: '/tu/formulir-kompetensi',
  },
  {
    id: 'rekap',
    label: 'Rekap Kompetensi',
    icon: BarChart3,
    path: '/tu/rekap-kompetensi',
  },
];

const TuSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleMenuClick = (item) => {
    navigate(item.path);
    if (window.innerWidth < 1024 && onClose) {
      onClose();
    }
  };

  const getIsActive = (itemId) => {
    if (itemId === 'formulir') {
      return (
        location.pathname.startsWith('/tu/formulir-kompetensi') ||
        location.pathname === '/tu' ||
        location.pathname.startsWith('/tu/buat') ||
        location.pathname.startsWith('/tu/formulir')
      );
    }
    if (itemId === 'rekap') {
      return (
        location.pathname.startsWith('/tu/rekap-kompetensi') ||
        location.pathname.startsWith('/tu/rekap')
      );
    }
    return false;
  };

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 top-[74px] bg-black/45 z-30 lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar Container: disamakan dengan SekjurSidebar */}
      <aside
        className={`fixed top-[74px] bottom-0 left-0 w-[244px] bg-[#0A2352] text-white z-40 border-r border-white/10 font-sans transition-[transform,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] select-none ${
          isOpen
            ? 'translate-x-0 opacity-100'
            : '-translate-x-full opacity-0 pointer-events-none'
        }`}
        aria-hidden={!isOpen}
      >
        <SidebarMenuList
          items={MENU_ITEMS}
          getIsActive={getIsActive}
          onItemClick={handleMenuClick}
          ariaLabel="Menu Utama TU"
        />
      </aside>
    </>
  );
};

export default TuSidebar;
