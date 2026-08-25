import React, { useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthContext, AuthProvider } from "./context/AuthContext";

// Pages Utama Interface Warga (PUBLIC)
import Home from "./pages/public/Home";
import Profil from "./pages/public/Profil";
import DataPenduduk from "./pages/public/DataPenduduk";
import Berita from "./pages/public/Berita";
import DetailBerita from "./pages/public/DetailBerita";
import Layanan from "./pages/public/Layanan";

// Pages CMS Admin (PRIVATE)
import LoginAdmin from "./pages/admin/LoginAdmin";
import Dashboard from "./pages/admin/Dashboard";
import ManageProfil from "./pages/admin/ManageProfil";
import ManagePenduduk from "./pages/admin/ManagePenduduk";
import ManageBerita from "./pages/admin/ManageBerita";
import ManageLayanan from "./pages/admin/ManageLayanan";

// Komponen Proteksi Rute Admin (Enterprise standard guard)
const ProtectedRoute = ({ children }) => {
  const { admin } = useContext(AuthContext);
  return admin ? children : <Navigate to="/admin/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ── INTERFACE WARGA (PUBLIC) ── */}
          <Route path="/" element={<Home />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/data-penduduk" element={<DataPenduduk />} />
          <Route path="/profil/sejarah" element={<Home />} />
          <Route path="/profil/visi-misi" element={<Home />} />
          <Route path="/profil/struktur" element={<Home />} />
          <Route path="/profil/geografis" element={<Home />} />
          <Route path="/berita" element={<Berita />} />
          <Route path="/berita/:id" element={<DetailBerita />} />
          <Route path="/layanan" element={<Layanan />} />
          <Route path="/pemerintahan" element={<Home />} />
          <Route path="/potensi-desa" element={<Home />} />
          <Route path="/fasilitas" element={<Home />} />
          <Route path="/galeri" element={<Home />} />
          <Route path="/administrasi" element={<Home />} />
          <Route path="/kontak" element={<Home />} />

          {/* ── INTERFACE ADMIN GATEWAY ── */}
          <Route path="/admin/login" element={<LoginAdmin />} />

          {/* ── CMS ADMIN SECURITY ZONE ── */}
          <Route path="/admin/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/admin/manage-profile" element={<ProtectedRoute><ManageProfil /></ProtectedRoute>} />
          <Route path="/admin/manage-penduduk" element={<ProtectedRoute><ManagePenduduk /></ProtectedRoute>} />
          <Route path="/admin/manage-berita" element={<ProtectedRoute><ManageBerita /></ProtectedRoute>} />
          <Route path="/admin/manage-layanan" element={<ProtectedRoute><ManageLayanan /></ProtectedRoute>} />

          {/* Fallback Route - Redirect rute typo langsung ke Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;