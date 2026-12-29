import React, { useState } from 'react';
import SekjurNavbar from '../../components/sekjur/SekjurNavbar';
import SekjurSidebar from '../../components/sekjur/SekjurSidebar';
import RekapKompetensiContent from '../../components/kajur/RekapKompetensiContent';

const RekapKompetensiSekjurPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('rekap');

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-[#0F1B33] font-sans flex flex-col">
      {/* Top Navbar */}
      <SekjurNavbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      {/* Main Layout: Sidebar + Content */}
      <div className="flex-1 flex w-full relative">
        <SekjurSidebar
          isOpen={isSidebarOpen}
          activeMenu={activeMenu}
          onSelectMenu={(menuId) => setActiveMenu(menuId)}
        />

        {/* Konten Utama (mode baca saja, komponen bersama dengan Kajur) */}
        <main className="flex-1 min-w-0 transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full">
          <div className="animate-page-enter">
            <RekapKompetensiContent role="Sekjur" />
          </div>
        </main>
      </div>
    </div>
  );
};

export default RekapKompetensiSekjurPage;
