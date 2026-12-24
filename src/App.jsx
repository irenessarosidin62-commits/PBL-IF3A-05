import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Landing from './pages/Landing';
import Forbidden from './pages/Forbidden';
import NotFound from './pages/NotFound';
import BerandaDosen from './pages/BerandaDosen';
import UserManagementPage from './pages/admin/UserManagementPage';
import CurriculumPage from './pages/kps/CurriculumPage';
import CompetencyFormPage from './pages/tu/CompetencyFormPage';
import CreateCompetencyFormPage from './pages/tu/CreateCompetencyFormPage';
import CompetencyRecapPage from './pages/tu/CompetencyRecapPage';
import SarprasPage from './pages/laboran/SarprasPage';
import LaboranCompetencyPage from './pages/laboran/LaboranCompetencyPage';
import RekapKompetensiPage from './pages/kajur/RekapKompetensiPage';
import AnalisisGapPage from './pages/kajur/AnalisisGapPage';
import RekomendasiPenugasanPage from './pages/kajur/RekomendasiPenugasanPage';
import AnalisisGapSekjurPage from './pages/sekjur/AnalisisGapSekjurPage';
import DistribusiIBPPRPage from './pages/sekjur/DistribusiIBPPRPage';
import KelolaSdmSekjurPage from './pages/sekjur/KelolaSdmSekjurPage';
import RekapKompetensiSekjurPage from './pages/sekjur/RekapKompetensiSekjurPage';
import DistribusiBebanPage from './pages/sekjur/DistribusiBebanPage';
import PemetaanDosenWaliPage from './pages/sekjur/PemetaanDosenWaliPage';
import ProtectedRoute from './routes/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <div className="font-sans text-primary bg-background min-h-screen">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/403" element={<Forbidden />} />
          <Route path="/404" element={<NotFound />} />

          {/* Protected Routes per Role */}
          <Route element={<ProtectedRoute allowedRole="Admin" />}>
            <Route path="/admin" element={<UserManagementPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="Tata Usaha" />}>
            <Route path="/tu" element={<CompetencyFormPage />} />
            <Route path="/tu/formulir" element={<CompetencyFormPage />} />
            <Route path="/tu/buat" element={<CreateCompetencyFormPage />} />
            <Route path="/tu/rekap" element={<CompetencyRecapPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="KPS" />}>
            <Route path="/kps" element={<CurriculumPage />} />
            <Route path="/data-kurikulum" element={<CurriculumPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="Laboran" />}>
            <Route path="/laboran" element={<Navigate to="/laboran/sarpras" replace />} />
            <Route path="/laboran/sarpras" element={<SarprasPage />} />
            <Route path="/laboran/kompetensi" element={<LaboranCompetencyPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="Sekjur" />}>
            <Route path="/sekjur" element={<KelolaSdmSekjurPage />} />
            <Route path="/sekjur/kelola-sdm" element={<KelolaSdmSekjurPage />} />
            <Route path="/sekjur/rekap-kompetensi" element={<RekapKompetensiSekjurPage />} />
            <Route path="/sekjur/distribusi-beban" element={<DistribusiBebanPage />} />
            <Route path="/sekjur/pemetaan-dosen-wali" element={<PemetaanDosenWaliPage />} />
            <Route path="/sekjur/analisis-gap" element={<AnalisisGapSekjurPage />} />
            <Route path="/sekjur/distribusi-ibppr" element={<DistribusiIBPPRPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="Kajur" />}>
            <Route path="/kajur" element={<RekapKompetensiPage />} />
            <Route path="/kajur/analisis-gap" element={<AnalisisGapPage />} />
            <Route path="/kajur/rekomendasi" element={<RekomendasiPenugasanPage />} />
            <Route path="/kajur/rekomendasi-penugasan" element={<RekomendasiPenugasanPage />} />
            <Route path="/rekap-kompetensi-kajur" element={<RekapKompetensiPage />} />
            <Route path="/analisis-gap-kajur" element={<AnalisisGapPage />} />
            <Route path="/rekomendasi-penugasan-kajur" element={<RekomendasiPenugasanPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="Dosen" />}>
            <Route path="/dosen" element={<BerandaDosen />} />
            <Route path="/beranda-dosen" element={<BerandaDosen />} />
          </Route>

          {/* 404 Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;
