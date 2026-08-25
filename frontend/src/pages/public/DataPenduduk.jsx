import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

export default function DataPenduduk() {
  const [penduduk, setPenduduk] = useState([]);
  const [totalKK, setTotalKK] = useState(0); // State untuk menampung jumlah KK dari input admin profil
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/api/penduduk"),
      api.get("/api/profil")
    ])
      .then(([resPenduduk, resProfil]) => {
        setPenduduk(resPenduduk.data || []);
        
        // Ambil nilai KK murni dari input manual admin profil desa
        const demografiProfil = resProfil.data?.demografi;
        
        // Cek apakah admin sudah menginput nilai KK (tidak boleh null, undefined, atau string kosong)
        if (demografiProfil && demografiProfil.kk !== undefined && demografiProfil.kk !== null && demografiProfil.kk !== "") {
          setTotalKK(Number(demografiProfil.kk));
        } else {
          setTotalKK(0); 
        }

        setLoading(false);
      })
      .catch((err) => {
        console.error("Gagal memuat data kependudukan:", err);
        setPenduduk([]);
        setLoading(false);
      });
  }, []);

  const filteredData = penduduk.filter((item) =>
    item.nama?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // LOGIKA UTAMA: KALKULASI AGREGAT OTOMATIS DARI API
  const totalJiwa = penduduk.length;
  const totalLaki = penduduk.filter((p) => p.jk === "L").length;
  const totalPerempuan = penduduk.filter((p) => p.jk === "P").length;
  
  const anak = penduduk.filter((p) => p.usia <= 17).length;
  const produktif = penduduk.filter((p) => p.usia >= 17 && p.usia <= 59).length;
  const lansia = penduduk.filter((p) => p.usia >= 60).length;

  // Persentase untuk visualisasi diagram batang/bar
  const persenLaki = totalJiwa ? Math.round((totalLaki / totalJiwa) * 100) : 0;
  const persenPerempuan = totalJiwa ? Math.round((totalPerempuan / totalJiwa) * 100) : 0;

  if (loading) return <div className="text-center py-20 text-indigo-600 animate-pulse">Memuat data kependudukan...</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-16">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900">Demografi & Data Penduduk</h1>
          <p className="text-gray-500 text-sm mt-1">Informasi statistik sosial dan data terintegrasi Desa Nabila.</p>
        </div>

        {totalJiwa === 0 ? (
          /* TAMPILAN JIKA DATA DI DATABASE MASIH KOSONG */
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-gray-700">Data Statistik & Kependudukan Belum Tersedia</h3>
            <p className="text-gray-500 mt-2 text-sm">Mohon maaf, admin desa belum menginput atau mengunggah data penduduk terbaru.</p>
          </div>
        ) : (
          /* TAMPILAN JIKA DATA DARI API SUDAH MASUK */
          <div className="space-y-8">
            
            {/* 1. ROW DIAGRAM & WIDGET STATISTIK */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* CARD RINGKASAN */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Total Warga Terdata</span>
                  <span className="text-4xl font-black text-indigo-600 mt-2 block">{totalJiwa} Jiwa</span>
                </div>
                <div className="border-t pt-3 mt-4 flex justify-between text-xs text-gray-500 font-semibold">
                  <span>Jumlah Kepala Keluarga:</span>
                  <span className="text-gray-900 font-bold">{totalKK || "-"} KK</span>
                </div>
              </div>

              {/* GENDER SPLIT BAR CHART MURNI TAILWIND */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-4">Rasio Jenis Kelamin</span>
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1 font-semibold">
                      <span>Laki-laki ({totalLaki} Jiwa)</span>
                      <span className="font-bold text-indigo-600">{persenLaki}%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full transition-all duration-500" style={{ width: `${persenLaki}%` }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1 font-semibold">
                      <span>Perempuan ({totalPerempuan} Jiwa)</span>
                      <span className="font-bold text-pink-500">{persenPerempuan}%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-pink-500 h-full transition-all duration-500" style={{ width: `${persenPerempuan}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* AGE COHORTS GRID */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-3">Kelompok Usia Khusus</span>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-gray-500"> Anak-anak (0-17 Tahun):</span>
                    <span className="font-bold text-gray-800">{anak} Jiwa</span>
                  </div>
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-gray-500"> Produktif (18-59 Tahun):</span>
                    <span className="font-bold text-gray-800">{produktif} Jiwa</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500"> Lansia (60+ Tahun):</span>
                    <span className="font-bold text-gray-800">{lansia} Jiwa</span>
                  </div>
                </div>
              </div>

            </div>

            {/* 2. TABEL DATA PENDUDUK KONSUMSI PUBLIK */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white">
                <h2 className="text-lg font-bold text-gray-900">Daftar Log Penduduk Desa</h2>
                <input
                  type="text"
                  placeholder="Cari nama warga..."
                  className="w-full sm:w-64 px-4 py-2 text-sm rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 outline-none transition-all"
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-gray-50 text-gray-500 uppercase text-xxs font-bold tracking-wider border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-xs">Nama Lengkap</th>
                      <th className="px-6 py-4 text-xs">NIK (Disamarkan)</th>
                      <th className="px-6 py-4 text-xs">JK</th>
                      <th className="px-6 py-4 text-xs">Usia</th>
                      <th className="px-6 py-4 text-xs">Mata Pencaharian</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredData.length > 0 ? (
                      filteredData.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                          <td className="px-6 py-4 font-semibold text-gray-900">{item.nama}</td>
                          <td className="px-6 py-4 text-gray-500 tracking-widest">
                            {item.nik ? `${item.nik.substring(0, 6)}******${item.nik.substring(12)}` : "-"}
                          </td>
                          <td className="px-6 py-4 text-gray-600 font-medium">{item.jk}</td>
                          <td className="px-6 py-4 text-gray-600">{item.usia} Thn</td>
                          <td className="px-6 py-4 text-gray-500">{item.pekerjaan || "-"}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center text-gray-400 italic">
                          Warga dengan nama tersebut tidak ditemukan.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}