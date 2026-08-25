import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

export default function DetailBerita() {
  const { id } = useParams();
  const [berita, setBerita] = useState(null);
  const [sidebarBerita, setSidebarBerita] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetailData = async () => {
      setLoading(true);
      try {
        const [resDetail, resAll] = await Promise.all([
          api.get(`/api/berita/${id}`),
          api.get("/api/berita")
        ]);
        setBerita(resDetail.data);
        setSidebarBerita((resAll.data || []).filter(item => item.id !== id).slice(0, 3));
      } catch (err) {
        console.error("Gagal memuat detail berita:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetailData();
    window.scrollTo(0, 0); // Scroll otomatis ke atas saat pindah artikel
  }, [id]);

  if (loading) return <div className="text-center py-20 text-indigo-600 font-medium">Memuat artikel...</div>;
  if (!berita) return <div className="text-center py-20 text-gray-500">Berita tidak ditemukan.</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-16">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1
lg:grid-cols-3
gap-8
lg:gap-12">

  <Link
    to="/berita"
    className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:underline mb-4"
>
    ← Kembali ke Berita
</Link>
        
        {/* KONTEN ARTIKEL (KIRI) */}
        <article className="lg:col-span-2 bg-white p-4
sm:p-6
lg:p-8 rounded-2xl shadow-sm border border-gray-100">
          <span className="inline-block text-indigo-600 font-bold text-xs uppercase tracking-wider px-2.5 py-1 bg-indigo-50 rounded-md mb-4">
            {berita.category || "Umum"}
          </span>
          <h1 className="text-2xl
sm:text-3xl
lg:text-4xl sm:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">{berita.title}</h1>
          <div className="text-gray-400 text-xs font-semibold mb-6 flex flex
flex-col
sm:flex-row
gap-2
sm:gap-4">
            <span>📅 {berita.createdAt ? new Date(berita.createdAt).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' }) : "Baru saja"}</span>
            <span>👤 Penulis: Admin Desa</span>
          </div>

          {berita.imageUrl ? (
            <img src={berita.imageUrl} className="w-full h-56
sm:h-72
lg:h-[400px] object-cover rounded-xl mb-8 shadow-sm" alt={berita.title} />
          ) : (
            <div className="w-full h-64 bg-slate-100 rounded-xl mb-8 flex items-center justify-center text-gray-400 font-semibold text-xs">Tidak Ada Gambar</div>
          )}

          <div className=" prose
prose-sm
sm:prose-base
lg:prose-lg
max-w-none text-gray-700 leading-relaxed whitespace-pre-line space-y-4">
            {berita.content}
          </div>
        </article>

        {/* SIDEBAR ARTIKEL TERBARU (KANAN) */}
        <aside className="order-first lg:order-last">
          <div className="bg-white p-4
sm:p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-base
sm:text-lg mb-4 text-gray-900 border-b pb-3">Artikel Terbaru</h3>
            {sidebarBerita.length === 0 ? (
              <p className="text-xs text-gray-400 italic">Belum ada artikel lainnya.</p>
            ) : (
              <ul className="space-y-4">
                {sidebarBerita.map((item) => (
                  <li key={item.id} className="border-b border-gray-100 pb-3 last:border-none last:pb-0">
                    <Link to={`/berita/${item.id}`} className="group flex gap-3 items-center">
                      {item.imageUrl && (
                        <img src={item.imageUrl} alt="" className="w-16 h-16
sm:w-14
sm:h-14 rounded-lg object-cover flex-shrink-0" />
                      )}
                      <div>
                        <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider block">{item.category}</span>
                        <h4 className="text-xs font-bold text-gray-800 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug">
                          {item.title}
                        </h4>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}