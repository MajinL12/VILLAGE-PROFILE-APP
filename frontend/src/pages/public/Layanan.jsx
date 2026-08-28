import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

export default function Layanan() {
  const [data, setData] = useState({ kontak: [], dokumen: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Tarik data riil dari backend desa
    api.get("/api/layanan")
      .then((res) => {
        setData(res.data || { kontak: [], dokumen: [] });
        setLoading(false);
      })
      .catch((err) => {
        console.error("Gagal memuat data layanan:", err);
        setData({ kontak: [], dokumen: [] });
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-20 text-indigo-600 animate-pulse font-medium">Memuat info layanan desa...</div>;

  const hasKontak = data.kontak && data.kontak.length > 0;
  const hasDokumen = data.dokumen && data.dokumen.length > 0;

  // Helper untuk mengekstrak ekstensi file dari URL/string file (contoh: .pdf, .docx)
  const getFileExtension = (url) => {
    if (!url) return "PDF";
    const extension = url.split('.').pop().split('?')[0];
    return extension ? extension.toUpperCase() : "PDF";
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-16">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight">Pusat Layanan Warga</h1>
          <p className="text-sm sm:text-base text-gray-500 mt-2">Akses dokumen publik secara mandiri dan kontak darurat perangkat desa.</p>
        </div>

        {/* UTAMAKAN GRID LAYOUT DUA KOLOM */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          
          {/* SEKSI 1: KONTAK PENTING */}
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 border-b pb-2 flex items-center gap-2">
              📞 Kontak 
            </h2>
            
            {!hasKontak ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm text-gray-400 italic text-sm">
                Data Kontak Belum Tersedia
              </div>
            ) : (
              <div className="space-y-4">
                {data.kontak.map((p, i) => {
                  const fotoUrl = p.foto || p.photo;
                  // Menggunakan p.nama atau fallback ke p.name jika data backend menggunakan key 'name'
                  const namaKontak = p.nama || p.name || "Tanpa Nama";
                  
                  return (
                    <div key={i} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col
sm:flex-row
sm:justify-between
sm:items-center
gap-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3.5">
                        {/* FOTO / AVATAR MUKA KONTAK */}
                        <div className="w-14 h-14 sm:w-12 sm:h-12 rounded-full bg-indigo-50 border border-indigo-100 overflow-hidden flex-shrink-0 flex items-center justify-center shadow-sm">
                          {fotoUrl ? (
                            <img src={fotoUrl} alt={namaKontak} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-xs font-bold text-indigo-600">
                              {namaKontak.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>

                        <div>
                          <p className="font-bold text-gray-900 text-base">{namaKontak}</p>
                          <p className="text-xs font-bold text-indigo-600 uppercase mt-0.5 tracking-wider">{p.jabatan}</p>
                        </div>
                      </div>

                      {(p.noHp || p.phone) && (
                        <a 
                          href={`https://wa.me/${(p.noHp || p.phone).replace(/\D/g, '')}`} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="w-full
sm:w-auto
justify-center
px-5
py-3 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors shadow-sm flex items-center gap-1 flex-shrink-0"
                        >
                          💬 Hubungi
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* SEKSI 2: UNDUH DOKUMEN / FORMAT SURAT */}
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 border-b pb-2 flex items-center gap-2">
              📄 Blanko & Unduh Dokumen
            </h2>
            
            {!hasDokumen ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm text-gray-400 italic text-sm">
                Berkas Dokumen Belum Tersedia
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {data.dokumen.map((surat) => {
                  const namaDokumen = surat.namaDokumen || surat.title || surat.nama || "Dokumen Tanpa Judul";
                  const fileUrl = surat.url || surat.fileUrl || "#";
                  const fileFormat = surat.format || surat.category || getFileExtension(fileUrl);

                  return (
                    <button
  key={surat.id || surat._id}
  onClick={async () => {
    try {
      const response = await fetch(fileUrl);

      if (!response.ok) {
        throw new Error("Gagal mengambil file");
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = namaDokumen || "dokumen.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Gagal download:", error);
      alert("Gagal mengunduh dokumen.");
    }
  }}
  className="bg-white p-5 rounded-xl border border-gray-100 border-l-4 border-l-indigo-600 shadow-sm flex flex-col sm:flex-row gap-3 hover:bg-indigo-50/40 transition-all cursor-pointer group"
>
                      <div>
                        <span className="font-bold text-gray-800 text-sm group-hover:text-indigo-600 transition-colors block">
                          {namaDokumen}
                        </span>
                        <span className="text-[10px] font-semibold text-gray-400 uppercase mt-1 block">
                          Format: {fileFormat}
                        </span>
                      </div>
                      <span className="text-indigo-600 text-xs font-bold border border-indigo-100 bg-indigo-50/50 px-3 py-1.5 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-all">
                        Download ↓
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

        </div>
      </main>
    </div>
  );
}