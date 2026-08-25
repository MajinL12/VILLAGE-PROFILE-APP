import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

export default function Berita() {
  const [beritaList, setBeritaList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/berita")
      .then((res) => {
        setBeritaList(res.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Gagal mengambil berita:", err);
        setBeritaList([]);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-20 text-indigo-600 animate-pulse">Memuat portal berita...</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-16">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Kabar & Berita Desa</h1>
          <p className="text-gray-500 text-sm mt-1">Informasi terkini mengenai kegiatan, agenda, dan prestasi Desa Wakea-Kea.</p>
        </div>

        {beritaList.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <span className="text-4xl block mb-3">📰</span>
            <h3 className="text-xl font-bold text-gray-700">Belum Ada Berita Terbaru</h3>
            <p className="text-gray-500 mt-2 text-sm">Admin desa belum menerbitkan artikel atau pengumuman untuk saat ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* BERITA UTAMA / HEADLINE (Kiri - Makan 2 Kolom) */}
            {beritaList[0] && (
              <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col justify-between">
                <div>
                  {beritaList[0].imageUrl ? (
                    <img src={beritaList[0].imageUrl} alt={beritaList[0].title} className="w-full h-96 object-cover" />
                  ) : (
                    <div className="w-full h-64 bg-slate-100 flex items-center justify-center text-gray-400 text-xs font-semibold">Tidak Ada Gambar</div>
                  )}
                  <div className="p-6">
                    <span className="text-indigo-600 font-bold text-xs uppercase tracking-wider px-2 py-1 bg-indigo-50 rounded-md">
                      {beritaList[0].category || "Umum"}
                    </span>
                    <Link to={`/berita/${beritaList[0].id}`}>
                      <h2 className="text-2xl font-black text-gray-900 mt-3 leading-tight hover:text-indigo-600 cursor-pointer transition-colors">
                        {beritaList[0].title}
                      </h2>
                    </Link>
                    <p className="text-gray-500 text-sm mt-2 line-clamp-3">
                      {beritaList[0].content || "Buka detail berita untuk membaca selengkapnya..."}
                    </p>
                  </div>
                </div>
                <div className="p-6 border-t border-gray-50 text-xxs font-bold text-gray-400 uppercase">
                  Dipublikasikan: {beritaList[0].createdAt ? new Date(beritaList[0].createdAt).toLocaleDateString("id-ID") : "Baru saja"}
                </div>
              </div>
            )}

            {/* SIDEBAR LIST BERITA LAINNYA (Kanan - Sisa 1 Kolom) */}
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-1">Berita Terkait Lainnya</h3>
              
              {beritaList.length === 1 ? (
                <div className="text-xs text-gray-400 italic py-4">Belum ada berita tambahan lainnya.</div>
              ) : (
                beritaList.slice(1).map((berita) => (
                  <Link key={berita.id} to={`/berita/${berita.id}`} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 items-center hover:shadow-md transition-shadow cursor-pointer block">
                    {berita.imageUrl ? (
                      <img src={berita.imageUrl} alt={berita.title} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-20 h-20 bg-slate-100 rounded-xl flex items-center justify-center text-gray-400 text-xxs flex-shrink-0">No Img</div>
                    )}
                    <div className="space-y-1">
                      <span className="text-indigo-600 font-bold text-xxs uppercase tracking-wider block">{berita.category || "Umum"}</span>
                      <h4 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2 hover:text-indigo-600 transition-colors">
                        {berita.title}
                      </h4>
                    </div>
                  </Link>
                ))
              )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
}