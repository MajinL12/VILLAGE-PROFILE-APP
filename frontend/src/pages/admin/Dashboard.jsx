import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import api from "../../services/api";

export default function Dashboard() {
  const { admin, logoutUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout");
      logoutUser(); // Hapus state global dan localStorage
      navigate("/"); // Tendang balik ke halaman utama warga
    } catch (err) {
      console.error("Gagal logout dari server:", err);
      logoutUser(); // Tetap hapus local session jika server bermasalah
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans flex">
      {/* Sidebar Ringkas */}
      <aside className="w-64 bg-slate-900 text-white p-6 flex flex-col justify-between hidden md:flex">
        <div className="space-y-6">
          <div className="text-xl font-bold tracking-wider text-indigo-400">CMS PANEL</div>
          <nav className="space-y-2 text-sm">
            <div 
              onClick={() => navigate("/admin/dashboard")} 
              className="px-3 py-2 bg-slate-800 rounded-lg text-white font-medium cursor-pointer"
            >
              Dashboard
            </div>
            <div 
              onClick={() => navigate("/admin/manage-profile")} 
              className="px-3 py-2 text-slate-400 hover:bg-slate-800 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              Kelola Profil
            </div>
            <div 
              onClick={() => navigate("/admin/manage-penduduk")} 
              className="px-3 py-2 text-slate-400 hover:bg-slate-800 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              Data Penduduk
            </div>
            <div 
              onClick={() => navigate("/admin/manage-berita")} 
              className="px-3 py-2 text-slate-400 hover:bg-slate-800 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              Berita Desa
            </div>
            <div 
              onClick={() => navigate("/admin/manage-layanan")} 
              className="px-3 py-2 text-slate-400 hover:bg-slate-800 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              Layanan Desa
            </div>
          </nav>
        </div>
        
        <button 
          onClick={handleLogout}
          className="w-full text-center py-2.5 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-semibold transition-colors"
        >
          Keluar (Logout)
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard Utama</h1>
            <p className="text-sm text-gray-500">Selamat datang kembali, {admin?.name || 'Admin'}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="md:hidden px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-8 md:hidden">

<button
onClick={()=>navigate("/admin/manage-profile")}
className="rounded-xl bg-white p-4 shadow border"
>
Profil
</button>

<button
onClick={()=>navigate("/admin/manage-penduduk")}
className="rounded-xl bg-white p-4 shadow border"
>
Penduduk
</button>

<button
onClick={()=>navigate("/admin/manage-berita")}
className="rounded-xl bg-white p-4 shadow border"
>
Berita
</button>

<button
onClick={()=>navigate("/admin/manage-layanan")}
className="rounded-xl bg-white p-4 shadow border"
>
Layanan
</button>

</div>

        {/* Status Ringkas Card */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-400 uppercase">Akses Level</h3>
            <p className="text-2xl font-bold text-indigo-600 mt-2">{admin?.role}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-400 uppercase">Username</h3>
            <p className="text-2xl font-bold text-gray-800 mt-2">@{admin?.username}</p>
          </div>
        </div>
      </main>
    </div>
  );
}